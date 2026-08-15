import { NextResponse } from 'next/server';
import { 
  addPlayerToTeamInDb, 
  removePlayerFromTeamInDb, 
  getEventsFromDb, 
  getUsersFromDb, 
  getTeamsFromDb, 
  saveUserToDb 
} from '../../../lib/db';
import { verifyAdminAuth } from '../../../lib/auth';
import { isSupabaseConfigured, supabaseAdmin } from '../../../lib/supabase/admin';

export async function POST(req: Request) {
  try {
    verifyAdminAuth(req);
    const body = await req.json();
    const { teamCode, player, isSubstitute, action } = body;

    if (!teamCode) {
      return NextResponse.json({ error: 'Team code is required.' }, { status: 400 });
    }

    const [teams, events, users] = await Promise.all([
      getTeamsFromDb(),
      getEventsFromDb(),
      getUsersFromDb()
    ]);

    const targetTeam = teams.find(t => t.teamCode === teamCode);
    if (!targetTeam) {
      return NextResponse.json({ error: `Team with code "${teamCode}" not found.` }, { status: 404 });
    }

    const event = events.find(e => e.id === targetTeam.eventId);
    if (!event) {
      return NextResponse.json({ error: 'Associated event not found.' }, { status: 404 });
    }

    // 1. Process REMOVE action
    if (action === 'remove') {
      if (!player?.rollNo) {
        return NextResponse.json({ error: 'Player roll number is required to remove player.' }, { status: 400 });
      }

      const cleanRoll = player.rollNo.trim().toUpperCase();
      const registeredUser = users.find(u => u.rollNo.trim().toUpperCase() === cleanRoll);

      // Perform DB removal of teammate/sub
      const updatedTeam = await removePlayerFromTeamInDb(teamCode, cleanRoll);

      // If registered, remove event from their registrationDetails and registeredEvents
      if (registeredUser) {
        if (registeredUser.registeredEvents) {
          registeredUser.registeredEvents = registeredUser.registeredEvents.filter(id => id !== targetTeam.eventId);
        }
        if (registeredUser.registrationDetails) {
          delete registeredUser.registrationDetails[targetTeam.eventId];
        }
        await saveUserToDb(registeredUser);

        // Supabase removal
        if (isSupabaseConfigured) {
          try {
            await supabaseAdmin.from('event_registrations')
              .delete()
              .eq('user_email', registeredUser.email)
              .eq('event_id', targetTeam.eventId);
          } catch (e) {
            console.error('Failed to sync remove from Supabase:', e);
          }
        }
      }

      // Sync Leader User's teammates/substitutes list
      const leaderUser = users.find(u => u.email.toLowerCase() === targetTeam.leaderEmail.toLowerCase());
      if (leaderUser?.registrationDetails?.[targetTeam.eventId]) {
        const detail = leaderUser.registrationDetails[targetTeam.eventId];
        detail.teammates = (detail.teammates || []).filter((m: any) => m.rollNo.trim().toUpperCase() !== cleanRoll);
        detail.substitutes = (detail.substitutes || []).filter((s: any) => s.rollNo.trim().toUpperCase() !== cleanRoll);
        await saveUserToDb(leaderUser);
      }

      return NextResponse.json({ success: true, team: updatedTeam });
    }

    // 2. Process ADD action (Default)
    if (!player || !player.rollNo) {
      return NextResponse.json({ error: 'Player roll number is required to add player.' }, { status: 400 });
    }

    const cleanRoll = player.rollNo.trim().toUpperCase();
    const registeredUser = users.find(u => u.rollNo.trim().toUpperCase() === cleanRoll);

    // Enforce that only registered students can be added
    if (!registeredUser) {
      return NextResponse.json({
        error: `Roster error: Roll number "${cleanRoll}" is not registered on the platform. The student must register first.`
      }, { status: 400 });
    }

    // Enforce department verification for sports category only
    if (event.category === 'sports') {
      const leader = users.find(u => u.email.toLowerCase() === targetTeam.leaderEmail.toLowerCase());
      const leaderBranch = leader?.branch || targetTeam.teamName;
      if (leaderBranch && registeredUser.branch.trim().toUpperCase() !== leaderBranch.trim().toUpperCase()) {
        return NextResponse.json({
          error: `Department Violation: This sports team belongs to ${leaderBranch}. Cannot add player ${registeredUser.fullName} from ${registeredUser.branch}.`
        }, { status: 400 });
      }
    }

    // Check if team size limits would be exceeded
    const maxTeamCapacity = event.type === 'duo' ? 2 : (event.maxTeamSize || 5);
    const maxSubsCapacity = event.maxSubstitutes || 0;

    if (isSubstitute) {
      const currentSubs = targetTeam.substitutes?.length || 0;
      if (currentSubs >= maxSubsCapacity) {
        return NextResponse.json({
          error: `Roster error: This team has reached the maximum of ${maxSubsCapacity} substitute bench players.`
        }, { status: 400 });
      }
    } else {
      const currentMembers = targetTeam.members.length;
      if (currentMembers >= maxTeamCapacity) {
        return NextResponse.json({
          error: `Roster error: This team has reached the maximum of ${maxTeamCapacity} main roster players.`
        }, { status: 400 });
      }
    }

    // Prevent duplicate player or sub
    const isAlreadyMember = targetTeam.members.some(m => m.rollNo.toUpperCase() === cleanRoll) ||
                            (targetTeam.substitutes || []).some(s => s.rollNo.toUpperCase() === cleanRoll);
    if (isAlreadyMember) {
      return NextResponse.json({ error: `Roster error: ${registeredUser.fullName} (${cleanRoll}) is already in this team roster.` }, { status: 400 });
    }

    // Perform DB addition using registered user's actual details to prevent spelling/casing mistakes
    const resolvedPlayer = {
      name: registeredUser.fullName,
      rollNo: registeredUser.rollNo,
      email: registeredUser.email
    };

    const updatedTeam = await addPlayerToTeamInDb(
      teamCode,
      resolvedPlayer,
      !!isSubstitute
    );

    // Sync newly added teammate's user record (event registration details)
    if (!registeredUser.registeredEvents) registeredUser.registeredEvents = [];
    if (!registeredUser.registeredEvents.includes(targetTeam.eventId)) {
      registeredUser.registeredEvents.push(targetTeam.eventId);
    }
    if (!registeredUser.registrationDetails) registeredUser.registrationDetails = {};
    registeredUser.registrationDetails[targetTeam.eventId] = {
      phoneNo: registeredUser.phoneNo || '',
      teamName: targetTeam.teamName,
      teamCode: teamCode,
      status: targetTeam.paymentStatus === 'paid' ? 'confirmed' : 'pending_acceptance',
      paymentStatus: targetTeam.paymentStatus === 'paid' ? 'paid' : 'pending_members',
      teammates: []
    };
    (registeredUser.registrationDetails[targetTeam.eventId] as any).isLeader = false;
    await saveUserToDb(registeredUser);

    // Sync to Supabase for the added student's event registrations table
    if (isSupabaseConfigured) {
      try {
        await supabaseAdmin.from('event_registrations').upsert({
          user_email: registeredUser.email,
          roll_no: registeredUser.rollNo,
          event_id: targetTeam.eventId,
          phone_no: registeredUser.phoneNo || '',
          team_name: targetTeam.teamName,
          status: targetTeam.paymentStatus === 'paid' ? 'confirmed' : 'pending_acceptance',
          teammates: []
        }, { onConflict: 'user_email,event_id' });
      } catch (e) {
        console.error('Failed to sync added user registration to Supabase:', e);
      }
    }

    // Sync Leader User's teammates/substitutes list
    const leaderUser = users.find(u => u.email.toLowerCase() === targetTeam.leaderEmail.toLowerCase());
    if (leaderUser?.registrationDetails?.[targetTeam.eventId]) {
      const detail = leaderUser.registrationDetails[targetTeam.eventId];
      if (isSubstitute) {
        if (!detail.substitutes) detail.substitutes = [];
        detail.substitutes.push(resolvedPlayer);
      } else {
        if (!detail.teammates) detail.teammates = [];
        detail.teammates.push(resolvedPlayer);
      }
      await saveUserToDb(leaderUser);
    }

    return NextResponse.json({ success: true, team: updatedTeam });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || 'Failed to update team roster.' }, { status: 500 });
  }
}
