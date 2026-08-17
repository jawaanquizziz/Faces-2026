import { NextResponse } from 'next/server';
import { 
  addPlayerToTeamInDb, 
  removePlayerFromTeamInDb, 
  getEventsFromDb, 
  getUsersFromDb, 
  getTeamsFromDb, 
  saveUserToDb,
  saveTeamToDb,
  getPaymentSettingsFromDb
} from '../../../lib/db';
import { verifyUserAuth } from '../../../lib/auth';

export async function POST(req: Request) {
  try {
    let authUser: { rollNo: string; email: string };
    try {
      authUser = verifyUserAuth(req);
    } catch {
      return NextResponse.json({ error: 'Unauthorized: Please log in as team leader.' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { teamCode, eventId, action, player, isSubstitute, newTeamName } = body || {};

    if (!teamCode || !eventId) {
      return NextResponse.json({ error: 'Team code and Event ID are required.' }, { status: 400 });
    }

    const [teams, events, users] = await Promise.all([
      getTeamsFromDb(),
      getEventsFromDb(),
      getUsersFromDb()
    ]);

    const event = events.find((e: any) => e.id === eventId);
    if (!event) {
      return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
    }

    // Find the team by code and eventId
    let targetTeam = teams.find((t: any) => t.teamCode === teamCode && t.eventId === eventId);
    
    // Find team leader user - try multiple strategies in priority order
    let leaderUser = users.find((u: any) => 
      u.registrationDetails?.[eventId]?.teamCode === teamCode && 
      u.registrationDetails?.[eventId]?.isLeader === true
    );

    // Fallback 1: Find by explicit teams table
    if (!leaderUser && targetTeam?.leaderEmail) {
      leaderUser = users.find((u: any) => 
        u.email?.toLowerCase() === targetTeam.leaderEmail?.toLowerCase()
      );
    }

    // Fallback 2: The current logged-in user holds the team code (they created it)
    // This is the most likely case for leaders who registered without isLeader flag
    const authUserRecord = users.find((u: any) =>
      u.rollNo?.toUpperCase() === authUser.rollNo.toUpperCase() ||
      u.email?.toLowerCase() === authUser.email.toLowerCase()
    );
    if (!leaderUser && authUserRecord?.registrationDetails?.[eventId]?.teamCode === teamCode) {
      leaderUser = authUserRecord;
    }

    if (!targetTeam && !leaderUser) {
      return NextResponse.json({ error: 'Team not found.' }, { status: 404 });
    }

    const leaderEmail = targetTeam?.leaderEmail || leaderUser?.email || '';
    const leaderRoll = leaderUser?.rollNo || '';

    // Security Check: ONLY the team leader can edit the team!
    // Multiple checks: email match, rollNo match, or the requesting user is the one who holds the team code
    const isLeader = (leaderEmail && authUser.email.toLowerCase() === leaderEmail.toLowerCase()) ||
                     (leaderRoll && authUser.rollNo.toUpperCase() === leaderRoll.toUpperCase()) ||
                     (authUserRecord?.registrationDetails?.[eventId]?.teamCode === teamCode);

    if (!isLeader) {
      return NextResponse.json({ error: 'Forbidden: Only the team leader is permitted to edit team roster details.' }, { status: 403 });
    }

    // Use the leader's own record if still not found
    if (!leaderUser) leaderUser = authUserRecord;

    // Roster lock: Do not allow modifications once payment is completed
    const isPaid = (targetTeam?.paymentStatus === 'paid') ||
                   (leaderUser?.registrationDetails?.[eventId]?.paymentStatus === 'paid');
    if (isPaid) {
      return NextResponse.json({ error: 'Locked: This team has already completed payment. Team details cannot be modified after payment.' }, { status: 400 });
    }

    // 1. Action: Rename Team
    if (action === 'rename') {
      if (!newTeamName || !newTeamName.trim()) {
        return NextResponse.json({ error: 'New team name is required.' }, { status: 400 });
      }
      const cleanName = newTeamName.trim();
      
      if (targetTeam) {
        targetTeam.teamName = cleanName;
        await saveTeamToDb(targetTeam);
      }

      // Update team name in leader's details
      if (leaderUser && leaderUser.registrationDetails?.[eventId]) {
        leaderUser.registrationDetails[eventId].teamName = cleanName;
        await saveUserToDb(leaderUser);
      }

      // Sync to all members in DB
      for (const u of users) {
        if (u.registrationDetails && u.registrationDetails[eventId]?.teamCode === teamCode) {
          u.registrationDetails[eventId]!.teamName = cleanName;
          await saveUserToDb(u);
        }
      }

      return NextResponse.json({ success: true, message: 'Team name updated successfully.' });
    }

    // 2. Action: Remove player or sub
    if (action === 'remove') {
      if (!player?.rollNo) {
        return NextResponse.json({ error: 'Player roll number is required to remove player.' }, { status: 400 });
      }

      const cleanRoll = player.rollNo.trim().toUpperCase();

      // Prevent leader from removing themselves
      if (cleanRoll === leaderRoll.toUpperCase()) {
        return NextResponse.json({ error: 'Team leader cannot be removed from the team.' }, { status: 400 });
      }

      // Update explicit teams table record
      if (targetTeam) {
        await removePlayerFromTeamInDb(teamCode, cleanRoll);
      }

      // Sync registered user's registration details
      const removedUser = users.find((u: any) => u.rollNo?.trim().toUpperCase() === cleanRoll);
      if (removedUser) {
        if (removedUser.registeredEvents) {
          removedUser.registeredEvents = removedUser.registeredEvents.filter((id: string) => id !== eventId);
        }
        if (removedUser.registrationDetails) {
          delete removedUser.registrationDetails[eventId];
        }
        await saveUserToDb(removedUser);
      }

      // Sync leader's details
      if (leaderUser && leaderUser.registrationDetails?.[eventId]) {
        const detail = leaderUser.registrationDetails[eventId];
        detail.teammates = (detail.teammates || []).filter((m: any) => (m.rollNo || '').trim().toUpperCase() !== cleanRoll);
        detail.substitutes = (detail.substitutes || []).filter((s: any) => (s.rollNo || '').trim().toUpperCase() !== cleanRoll);
        await saveUserToDb(leaderUser);
      }

      return NextResponse.json({ success: true, message: 'Player removed successfully from team.' });
    }

    // 3. Action: Add player or sub
    if (action === 'add') {
      if (!player || !player.rollNo) {
        return NextResponse.json({ error: 'Player roll number is required.' }, { status: 400 });
      }

      const cleanRoll = player.rollNo.trim().toUpperCase();
      const registeredUser = users.find((u: any) => u.rollNo?.trim().toUpperCase() === cleanRoll);

      if (!registeredUser) {
        return NextResponse.json({
          error: `Roll number "${cleanRoll}" is not registered on the platform. The student must create an account first.`
        }, { status: 400 });
      }

      // Department verification for sports category (excluding Duo)
      const paymentSettings = await getPaymentSettingsFromDb();
      if (paymentSettings.enforceSameDepartment && event.category === 'sports' && event.type !== 'duo') {
        const leaderBranch = leaderUser?.branch || registeredUser.branch;
        if (leaderBranch && registeredUser.branch.trim().toUpperCase() !== leaderBranch.trim().toUpperCase()) {
          return NextResponse.json({
            error: `Department Security Violation: This sports team belongs to ${leaderBranch}. Cannot add player ${registeredUser.fullName} from ${registeredUser.branch}.`
          }, { status: 400 });
        }
      }

      const isDuoOrSolo = event.type === 'duo' || event.type === 'solo';
      const maxTeamCapacity = event.type === 'duo' ? 2 : (event.maxTeamSize || 5);
      const maxSubsCapacity = isDuoOrSolo ? 0 : (event.maxSubstitutes || 2);

      // Check current members and subs
      const currentMembersCount = targetTeam ? targetTeam.members.length : ((leaderUser?.registrationDetails?.[eventId]?.teammates?.length || 0) + 1);
      const currentSubsCount = targetTeam ? (targetTeam.substitutes?.length || 0) : (leaderUser?.registrationDetails?.[eventId]?.substitutes?.length || 0);

      if (isSubstitute) {
        if (isDuoOrSolo || maxSubsCapacity === 0) {
          return NextResponse.json({ error: `Substitutes are not allowed for ${event.type === 'duo' ? 'Duo' : 'Solo'} events.` }, { status: 400 });
        }
        if (maxSubsCapacity && currentSubsCount >= maxSubsCapacity) {
          return NextResponse.json({ error: `Substitute bench is full! Maximum ${maxSubsCapacity} substitutes allowed.` }, { status: 400 });
        }
      } else {
        if (currentMembersCount >= maxTeamCapacity) {
          return NextResponse.json({ error: `Main team roster is full! Maximum ${maxTeamCapacity} main players allowed.` }, { status: 400 });
        }
      }

      // Check if already in team
      const existingMembers = targetTeam ? targetTeam.members : [{ rollNo: leaderRoll }, ...(leaderUser?.registrationDetails?.[eventId]?.teammates || [])];
      const existingSubs = targetTeam ? (targetTeam.substitutes || []) : (leaderUser?.registrationDetails?.[eventId]?.substitutes || []);
      const isAlreadyInTeam = existingMembers.some((m: any) => (m.rollNo || '').trim().toUpperCase() === cleanRoll) ||
                             existingSubs.some((s: any) => (s.rollNo || '').trim().toUpperCase() === cleanRoll);

      if (isAlreadyInTeam) {
        return NextResponse.json({ error: `${registeredUser.fullName} (${cleanRoll}) is already in this team.` }, { status: 400 });
      }

      const playerEntry = {
        name: registeredUser.fullName,
        rollNo: registeredUser.rollNo,
        email: registeredUser.email
      };

      // Add to explicit teams table if present
      if (targetTeam) {
        await addPlayerToTeamInDb(teamCode, playerEntry, !!isSubstitute);
      }

      // Inherit leader/team payment status for newly added user
      const leaderPayStatus = targetTeam?.paymentStatus || leaderUser?.registrationDetails?.[eventId]?.paymentStatus || 'unpaid';
      const isLeaderPaid = leaderPayStatus === 'paid';

      // Update newly added user's registration details
      if (!registeredUser.registeredEvents) registeredUser.registeredEvents = [];
      if (!registeredUser.registeredEvents.includes(eventId)) {
        registeredUser.registeredEvents.push(eventId);
      }
      if (!registeredUser.registrationDetails) registeredUser.registrationDetails = {};
      const currentTeamName = targetTeam?.teamName || leaderUser?.registrationDetails?.[eventId]?.teamName || `Team-${teamCode}`;
      registeredUser.registrationDetails[eventId] = {
        phoneNo: registeredUser.phoneNo || '',
        teamName: currentTeamName,
        teamCode: teamCode,
        status: isLeaderPaid ? 'confirmed' : 'pending_acceptance',
        paymentStatus: isLeaderPaid ? 'paid' : 'unpaid',
        teammates: []
      };
      (registeredUser.registrationDetails[eventId] as any).isLeader = false;
      await saveUserToDb(registeredUser);

      // Update leader's registration details
      if (leaderUser && leaderUser.registrationDetails?.[eventId]) {
        const detail = leaderUser.registrationDetails[eventId];
        if (isSubstitute) {
          if (!detail.substitutes) detail.substitutes = [];
          detail.substitutes.push(playerEntry);
        } else {
          if (!detail.teammates) detail.teammates = [];
          detail.teammates.push(playerEntry);
        }
        await saveUserToDb(leaderUser);
      }

      return NextResponse.json({ success: true, message: `${registeredUser.fullName} added successfully to team!` });
    }

    return NextResponse.json({ error: 'Invalid action specified.' }, { status: 400 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to edit team details.' }, { status: 500 });
  }
}
