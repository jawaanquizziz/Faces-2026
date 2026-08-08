<<<<<<< HEAD
import { NextResponse } from 'next/server';
import { readDb, writeDb, saveUserToDb, saveEventToDb, saveTeamToDb } from '../../../lib/db';
import { supabaseAdmin, isSupabaseConfigured } from '../../../lib/supabase/admin';

export async function POST(request: Request) {
  try {
    const { eventId, email, detail, mode, teamCodeToJoin } = await request.json();

    if (!eventId || !email) {
      return NextResponse.json({ error: 'Event ID and user Email are required!' }, { status: 400 });
    }

    const db = readDb();
    if (!db.teams) db.teams = [];
    const emailLower = email.toLowerCase();

    const userIndex = db.users.findIndex((u) => u.email.toLowerCase() === emailLower);
    if (userIndex === -1) {
      return NextResponse.json({ error: 'User not found!' }, { status: 404 });
    }

    const eventIndex = db.events.findIndex((e) => e.id === eventId);
    if (eventIndex === -1) {
      return NextResponse.json({ error: 'Event not found!' }, { status: 404 });
    }

    const user = db.users[userIndex];
    const event = db.events[eventIndex];
    let leaderUser: any = null;

    const registeredIndex = user.registeredEvents.indexOf(eventId);
    const isRegistering = registeredIndex === -1;

    if (isRegistering && event.isLocked) {
      return NextResponse.json({ error: 'Registrations for this event are currently locked by festival admins.' }, { status: 403 });
    }

    if (isRegistering && event.registeredCount >= event.maxParticipants && mode !== 'join_team') {
      return NextResponse.json({ error: 'All slots for this event are currently filled!' }, { status: 400 });
    }

    if (mode === 'pay_online') {
      // Team Leader paying online after teammates joined
      if (!user.registrationDetails?.[eventId]) {
        return NextResponse.json({ error: 'No team registration found to pay for.' }, { status: 400 });
      }

      user.registrationDetails[eventId].paymentStatus = 'paid';
      user.registrationDetails[eventId].status = 'confirmed';

      const teamCode = user.registrationDetails[eventId].teamCode;
      if (teamCode) {
        const teamObj = db.teams.find(t => t.teamCode === teamCode);
        if (teamObj) {
          teamObj.paymentStatus = 'paid';
        }
        // Mark all members' registrations as paid & confirmed
        db.users.forEach(u => {
          if (u.registrationDetails?.[eventId]?.teamCode === teamCode) {
            u.registrationDetails[eventId].paymentStatus = 'paid';
            u.registrationDetails[eventId].status = 'confirmed';
          }
        });
      }
    } else if (!isRegistering) {
      // Unregister
      user.registeredEvents.splice(registeredIndex, 1);
      const prevDetail = user.registrationDetails?.[eventId];
      if (user.registrationDetails) {
        delete user.registrationDetails[eventId];
      }
      // If user created a team code or was solo, decrement team/slot count
      if (!prevDetail?.teamCode || (prevDetail as any)?.isLeader !== false) {
        event.registeredCount = Math.max(0, event.registeredCount - 1);
      }
    } else {
      // Register
      user.registeredEvents.push(eventId);
      if (!user.registrationDetails) {
        user.registrationDetails = {};
      }

      if (mode === 'join_team') {
        if (!teamCodeToJoin) {
          return NextResponse.json({ error: 'Please enter a 5-digit Team Code to join!' }, { status: 400 });
        }
        const cleanCode = teamCodeToJoin.trim();
        
        // Find existing team by 5-digit code in db.teams or users' registration details
        let teamObj = db.teams.find((t) => t.teamCode === cleanCode && t.eventId === eventId);
        leaderUser = db.users.find(u => u.registrationDetails?.[eventId]?.teamCode === cleanCode);

        if (!teamObj && !leaderUser) {
          return NextResponse.json({ error: `Invalid Team Code "${cleanCode}". No team found with this 5-digit code for this event.` }, { status: 404 });
        }
        
        let teamName = detail?.teamName || teamObj?.teamName || leaderUser?.registrationDetails?.[eventId]?.teamName || `Team-${cleanCode}`;
        
        // Determine payment status based on whether leader or team is ready
        const currentPayStatus = teamObj?.paymentStatus || leaderUser?.registrationDetails?.[eventId]?.paymentStatus || 'ready_for_payment';

        user.registrationDetails[eventId] = {
          phoneNo: detail?.phoneNo || user.phoneNo || '',
          teamName: teamName,
          teamCode: cleanCode,
          status: currentPayStatus === 'paid' ? 'confirmed' : 'pending_acceptance',
          paymentStatus: currentPayStatus === 'paid' ? 'paid' : 'ready_for_payment',
          teammates: detail?.teammates || []
        };
        (user.registrationDetails[eventId] as any).isLeader = false;

        if (teamObj) {
          if (!teamObj.members.some(m => m.email === user.email)) {
            teamObj.members.push({ name: user.fullName, rollNo: user.rollNo, email: user.email });
          }
          
          const requiredTeamSize = event.type === 'duo' ? 2 : (event.maxTeamSize || 5);
          // Only unlock online payment when ALL required team members (e.g. 5 out of 5) have joined!
          if (teamObj.members.length >= requiredTeamSize && teamObj.paymentStatus !== 'paid') {
            teamObj.paymentStatus = 'ready_for_payment';
            if (leaderUser && leaderUser.registrationDetails?.[eventId]) {
              leaderUser.registrationDetails[eventId].paymentStatus = 'ready_for_payment';
            }
          }
        }
      } else if (mode === 'create_team' || event.type === 'duo' || event.type === 'team') {
        // Generate strictly unique random 5-digit numeric team code across all teams & users
        const isCodeTaken = (code: string) => {
          const inTeams = (db.teams || []).some((t) => t.teamCode === code);
          const inUsers = (db.users || []).some((u) => Object.values(u.registrationDetails || {}).some((d: any) => d?.teamCode === code));
          return inTeams || inUsers;
        };

        let randomCode = detail?.teamCode;
        if (!randomCode || randomCode.length !== 5 || isCodeTaken(randomCode)) {
          randomCode = Math.floor(10000 + Math.random() * 90000).toString();
          while (isCodeTaken(randomCode)) {
            randomCode = Math.floor(10000 + Math.random() * 90000).toString();
          }
        }

        const teamName = detail?.teamName || `${user.fullName}'s Team`;
        const leaderPhone = detail?.phoneNo || user.phoneNo || '';
        const teammates = detail?.teammates || [];

        // Team created! Payment status set to 'pending_members' until someone joins!
        user.registrationDetails[eventId] = {
          phoneNo: leaderPhone,
          teamName: teamName,
          teamCode: randomCode,
          status: 'pending_acceptance',
          paymentStatus: 'pending_members',
          teammates: teammates,
          substitutes: detail?.substitutes
        };
        (user.registrationDetails[eventId] as any).isLeader = true;

        db.teams.push({
          teamCode: randomCode,
          teamName: teamName,
          eventId: eventId,
          leaderEmail: user.email,
          leaderPhone: leaderPhone,
          paymentStatus: 'pending_members',
          members: [
            { name: user.fullName, rollNo: user.rollNo, email: user.email },
            ...teammates
          ],
          substitutes: detail?.substitutes,
          createdAt: new Date().toISOString()
        });

        // Creating a new team increments registeredCount by 1 slot!
        event.registeredCount++;
      } else {
        // Solo event: Starts as pending/unpaid so they can pay on their profile page
        user.registrationDetails[eventId] = {
          phoneNo: detail?.phoneNo || user.phoneNo || '',
          status: 'pending_acceptance',
          paymentStatus: 'ready_for_payment'
        };
      }
    }

    // Save changes locally and sync all affected entities to Supabase
    db.users[userIndex] = user;
    db.events[eventIndex] = event;
    writeDb(db);

    await saveUserToDb(user);
    await saveEventToDb(event);

    // If leaderUser was modified (e.g. status unlocked upon member joining), save leader user as well
    if (leaderUser && leaderUser.email !== user.email) {
      await saveUserToDb(leaderUser);
    }

    // Sync team to Supabase if teamCode was involved
    const activeTeamCode = user.registrationDetails?.[eventId]?.teamCode;
    if (activeTeamCode) {
      const activeTeam = db.teams.find(t => t.teamCode === activeTeamCode);
      if (activeTeam) {
        await saveTeamToDb(activeTeam);
      }
    }

    if (isSupabaseConfigured) {
      try {
        if (isRegistering) {
          await supabaseAdmin.from('event_registrations').insert({
            user_email: user.email,
            roll_no: user.rollNo,
            event_id: eventId,
            phone_no: detail?.phoneNo || user.phoneNo || '',
            team_name: detail?.teamName || user.registrationDetails?.[eventId]?.teamName || null,
            status: 'confirmed',
            teammates: detail?.teammates || []
          });
        } else {
          await supabaseAdmin.from('event_registrations')
            .delete()
            .eq('user_email', user.email)
            .eq('event_id', eventId);
        }
      } catch (err) {
        console.error('Failed to sync event registration table with Supabase:', err);
      }
    }

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Registration toggle failed' }, { status: 500 });
  }
}
=======
import { NextResponse } from 'next/server';
import { 
  getUsersFromDb, 
  getEventsFromDb, 
  getTeamsFromDb, 
  saveUserToDb, 
  saveEventToDb, 
  saveTeamToDb 
} from '../../../lib/db';
import { supabaseAdmin, isSupabaseConfigured } from '../../../lib/supabase/admin';
import { TeamItem } from '../../../lib/mockDb';

export async function POST(request: Request) {
  try {
    const { eventId, email, detail, mode, teamCodeToJoin } = await request.json();

    if (!eventId || !email) {
      return NextResponse.json({ error: 'Event ID and user Email are required!' }, { status: 400 });
    }

    const emailLower = email.toLowerCase();
    const users = await getUsersFromDb();
    const events = await getEventsFromDb();
    const teams = await getTeamsFromDb();

    const userIndex = users.findIndex((u) => u.email.toLowerCase() === emailLower);
    if (userIndex === -1) {
      return NextResponse.json({ error: 'User profile not found in database!' }, { status: 404 });
    }

    const eventIndex = events.findIndex((e) => e.id === eventId);
    if (eventIndex === -1) {
      return NextResponse.json({ error: 'Event not found in database!' }, { status: 404 });
    }

    const user = users[userIndex];
    const event = events[eventIndex];
    let leaderUser: any = null;

    const registeredIndex = user.registeredEvents.indexOf(eventId);
    const isRegistering = registeredIndex === -1;

    if (isRegistering && event.isLocked) {
      return NextResponse.json({ error: 'Registrations for this event are currently locked by festival admins.' }, { status: 403 });
    }

    if (isRegistering && event.registeredCount >= event.maxParticipants && mode !== 'join_team') {
      return NextResponse.json({ error: 'All slots for this event are currently filled!' }, { status: 400 });
    }

    if (mode === 'pay_online') {
      // Team Leader paying online after teammates joined
      if (!user.registrationDetails?.[eventId]) {
        return NextResponse.json({ error: 'No team registration found to pay for.' }, { status: 400 });
      }

      user.registrationDetails[eventId].paymentStatus = 'paid';
      user.registrationDetails[eventId].status = 'confirmed';

      const teamCode = user.registrationDetails[eventId].teamCode;
      if (teamCode) {
        const teamObj = teams.find((t: any) => t.teamCode === teamCode);
        if (teamObj) {
          teamObj.paymentStatus = 'paid';
          await saveTeamToDb(teamObj);
        }
        // Mark all members' registrations as paid & confirmed
        for (const u of users) {
          if (u.registrationDetails?.[eventId]?.teamCode === teamCode) {
            u.registrationDetails[eventId].paymentStatus = 'paid';
            u.registrationDetails[eventId].status = 'confirmed';
            await saveUserToDb(u);
          }
        }
      }
    } else if (!isRegistering) {
      // Unregister
      user.registeredEvents.splice(registeredIndex, 1);
      const prevDetail = user.registrationDetails?.[eventId];
      if (user.registrationDetails) {
        delete user.registrationDetails[eventId];
      }

      if (!prevDetail?.teamCode || (prevDetail as any)?.isLeader !== false) {
        event.registeredCount = Math.max(0, event.registeredCount - 1);
      }
    } else {
      // Register
      user.registeredEvents.push(eventId);
      if (!user.registrationDetails) {
        user.registrationDetails = {};
      }

      if (mode === 'pay_online') {
        if (!user.registrationDetails?.[eventId]) {
          return NextResponse.json({ error: 'No team registration found to pay for.' }, { status: 400 });
        }

        user.registrationDetails[eventId].paymentStatus = 'paid';
        user.registrationDetails[eventId].status = 'confirmed';

        const teamCode = user.registrationDetails[eventId].teamCode;
        if (teamCode) {
          const teamObj = teams.find(t => t.teamCode === teamCode);
          if (teamObj) {
            teamObj.paymentStatus = 'paid';
            await saveTeamToDb(teamObj);
          }
          // Mark all members' registrations as paid & confirmed
          for (const u of users) {
            if (u.registrationDetails?.[eventId]?.teamCode === teamCode) {
              u.registrationDetails[eventId].paymentStatus = 'paid';
              u.registrationDetails[eventId].status = 'confirmed';
              await saveUserToDb(u);
            }
          }
        }
      } else if (mode === 'join_team') {
        if (!teamCodeToJoin) {
          return NextResponse.json({ error: 'Please enter a 5-digit Team Code to join!' }, { status: 400 });
        }
        const cleanCode = teamCodeToJoin.trim();

        let teamObj = teams.find((t) => t.teamCode === cleanCode && t.eventId === eventId);
        leaderUser = users.find(u => u.registrationDetails?.[eventId]?.teamCode === cleanCode);

        if (!teamObj && !leaderUser) {
          return NextResponse.json({ error: `Invalid Team Code "${cleanCode}". No active team found with this 5-digit code for this event.` }, { status: 404 });
        }

        const maxTeamCapacity = event.type === 'duo' ? 2 : (event.maxTeamSize || 5);
        if (teamObj && teamObj.members.length >= maxTeamCapacity) {
          return NextResponse.json({ error: `Team "${teamObj.teamName}" is already full! Maximum ${maxTeamCapacity} players allowed per team.` }, { status: 400 });
        }

        let teamName = detail?.teamName || teamObj?.teamName || leaderUser?.registrationDetails?.[eventId]?.teamName || `Team-${cleanCode}`;
        const currentPayStatus = teamObj?.paymentStatus || leaderUser?.registrationDetails?.[eventId]?.paymentStatus || 'ready_for_payment';

        user.registrationDetails[eventId] = {
          phoneNo: detail?.phoneNo || user.phoneNo || '',
          teamName: teamName,
          teamCode: cleanCode,
          status: currentPayStatus === 'paid' ? 'confirmed' : 'pending_acceptance',
          paymentStatus: currentPayStatus === 'paid' ? 'paid' : 'ready_for_payment',
          teammates: detail?.teammates || []
        };
        (user.registrationDetails[eventId] as any).isLeader = false;

        if (teamObj) {
          if (!teamObj.members.some(m => (m.email || '').toLowerCase() === user.email.toLowerCase())) {
            teamObj.members.push({ name: user.fullName, rollNo: user.rollNo, email: user.email });
          }

          if (teamObj.members.length >= maxTeamCapacity && teamObj.paymentStatus !== 'paid') {
            teamObj.paymentStatus = 'ready_for_payment';
            if (leaderUser && leaderUser.registrationDetails?.[eventId]) {
              leaderUser.registrationDetails[eventId].paymentStatus = 'ready_for_payment';
            }
          }
          await saveTeamToDb(teamObj);
        }
      } else if (mode === 'create_team' || event.type === 'duo' || event.type === 'team') {
        const isCodeTaken = (code: string) => {
          const inTeams = teams.some((t) => t.teamCode === code);
          const inUsers = users.some((u) => Object.values(u.registrationDetails || {}).some((d: any) => d?.teamCode === code));
          return inTeams || inUsers;
        };

        let randomCode = detail?.teamCode;
        if (!randomCode || randomCode.length !== 5 || isCodeTaken(randomCode)) {
          randomCode = Math.floor(10000 + Math.random() * 90000).toString();
          while (isCodeTaken(randomCode)) {
            randomCode = Math.floor(10000 + Math.random() * 90000).toString();
          }
        }

        const teamName = detail?.teamName || `${user.fullName}'s Team`;
        const leaderPhone = detail?.phoneNo || user.phoneNo || '';
        const teammates = detail?.teammates || [];

        user.registrationDetails[eventId] = {
          phoneNo: leaderPhone,
          teamName: teamName,
          teamCode: randomCode,
          status: 'pending_acceptance',
          paymentStatus: 'pending_members',
          teammates: teammates,
          substitutes: detail?.substitutes
        };
        (user.registrationDetails[eventId] as any).isLeader = true;

        const newTeamObj: TeamItem = {
          teamCode: randomCode,
          teamName: teamName,
          eventId: eventId,
          leaderEmail: user.email,
          leaderPhone: leaderPhone,
          paymentStatus: 'pending_members',
          members: [
            { name: user.fullName, rollNo: user.rollNo, email: user.email },
            ...teammates
          ],
          substitutes: detail?.substitutes,
          createdAt: new Date().toISOString()
        };

        await saveTeamToDb(newTeamObj);
        event.registeredCount++;
      } else {
        // Solo event
        user.registrationDetails[eventId] = {
          phoneNo: detail?.phoneNo || user.phoneNo || '',
          status: 'confirmed',
          paymentStatus: 'paid'
        };
      }
    }

    await saveUserToDb(user);
    await saveEventToDb(event);

    if (leaderUser && leaderUser.email !== user.email) {
      await saveUserToDb(leaderUser);
    }

    if (isSupabaseConfigured) {
      try {
        if (isRegistering) {
          await supabaseAdmin.from('event_registrations').insert({
            user_email: user.email,
            roll_no: user.rollNo,
            event_id: eventId,
            phone_no: detail?.phoneNo || user.phoneNo || '',
            team_name: detail?.teamName || user.registrationDetails?.[eventId]?.teamName || null,
            status: 'confirmed',
            teammates: detail?.teammates || []
          });
        } else {
          await supabaseAdmin.from('event_registrations')
            .delete()
            .eq('user_email', user.email)
            .eq('event_id', eventId);
        }
      } catch (err) {
        console.error('Failed to sync event registration table with Supabase:', err);
      }
    }

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Registration failed' }, { status: 500 });
  }
}
>>>>>>> 7194a6b20a62ed758ee85354371ae4c715fe7f0c
