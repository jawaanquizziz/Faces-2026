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
import { verifyUserAuth } from '../../../lib/auth';
import { sendRegisteredEventsEmail } from '../../../lib/email';

export async function POST(request: Request) {
  try {
    // Require a valid student session
    let authUser: { rollNo: string; email: string };
    try {
      authUser = verifyUserAuth(request);
    } catch {
      return NextResponse.json({ error: 'Unauthorized: Please log in to register for events.' }, { status: 401 });
    }

    const { eventId, email, detail, mode, teamCodeToJoin } = await request.json();

    if (!eventId || !email) {
      return NextResponse.json({ error: 'Event ID and user Email are required!' }, { status: 400 });
    }

    // Ownership check — authenticated user can only act on their own email
    if (email.toLowerCase() !== authUser.email.toLowerCase()) {
      return NextResponse.json(
        { error: 'Forbidden: You can only register or modify your own event registrations.' },
        { status: 403 }
      );
    }

    const emailLower = email.toLowerCase();
    const [users, events, teams] = await Promise.all([
      getUsersFromDb(),
      getEventsFromDb(),
      getTeamsFromDb()
    ]);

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

    const registeredIndex = (user.registeredEvents || []).indexOf(eventId);
    const isRegistering = registeredIndex === -1;

    if (isRegistering && event.isLocked) {
      return NextResponse.json({ error: 'Registrations for this event are currently locked by festival admins.' }, { status: 403 });
    }

    if (isRegistering && event.registeredCount >= event.maxParticipants && mode !== 'join_team') {
      return NextResponse.json({ error: 'All slots for this event are currently filled!' }, { status: 400 });
    }

    if (mode === 'pay_online') {
      // Team Leader or Solo user paying online after teammates joined
      if (!user.registrationDetails?.[eventId]) {
        return NextResponse.json({ error: 'No registration found to pay for.' }, { status: 400 });
      }

      const { paymentId, orderId } = await request.json().catch(() => ({}));
      user.registrationDetails[eventId].paymentStatus = 'paid';
      user.registrationDetails[eventId].status = 'confirmed';
      if (paymentId) {
        user.registrationDetails[eventId].paymentId = paymentId;
      }
      if (orderId) {
        user.registrationDetails[eventId].orderId = orderId;
      }

      const teamCode = user.registrationDetails[eventId].teamCode;
      if (teamCode) {
        const teamObj = teams.find((t: any) => t.teamCode === teamCode);
        if (teamObj) {
          // Only the leader is allowed to flip the team to 'paid'
          const isLeader = teamObj.leaderEmail?.toLowerCase() === user.email.toLowerCase();
          if (isLeader) {
            teamObj.paymentStatus = 'paid';
            await saveTeamToDb(teamObj);
          }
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

      // Sync paid state to Supabase (event_registrations row for this user, and teams table)
      if (isSupabaseConfigured) {
        try {
          await supabaseAdmin
            .from('event_registrations')
            .update({ status: 'confirmed' })
            .eq('user_email', user.email)
            .eq('event_id', eventId);
          const teamCodeNow = user.registrationDetails[eventId]?.teamCode;
          if (teamCodeNow) {
            const refreshedTeam = teams.find((t: any) => t.teamCode === teamCodeNow);
            if (refreshedTeam) {
              await supabaseAdmin.from('teams').upsert({
                team_code: refreshedTeam.teamCode,
                team_name: refreshedTeam.teamName,
                event_id: refreshedTeam.eventId,
                leader_email: refreshedTeam.leaderEmail,
                leader_phone: refreshedTeam.leaderPhone,
                payment_status: refreshedTeam.paymentStatus,
                members: refreshedTeam.members,
                substitutes: refreshedTeam.substitutes,
                created_at: refreshedTeam.createdAt
              }, { onConflict: 'team_code' });
            }
          }
        } catch (err) {
          console.error('Failed to sync paid status to Supabase:', err);
        }
      }
    } else if (!isRegistering) {
      if (mode === 'unregister') {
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
        return NextResponse.json(
          { error: 'You are already registered for this event! Please go to your Account Page to check your registered events.' },
          { status: 400 }
        );
      }
    } else {
      // Register
      if (!user.registeredEvents) {
        user.registeredEvents = [];
      }
      user.registeredEvents.push(eventId);

      if (!user.registrationDetails) {
        user.registrationDetails = {};
      }

      if (mode === 'join_team') {
        if (!teamCodeToJoin) {
          return NextResponse.json({ error: 'Please enter a 5-digit Team Code to join!' }, { status: 400 });
        }
        const cleanCode = teamCodeToJoin.trim();

        let teamObj = teams.find((t) => t.teamCode === cleanCode && t.eventId === eventId);
        leaderUser = users.find(u => u.registrationDetails?.[eventId]?.teamCode === cleanCode);

        if (!teamObj && !leaderUser) {
          return NextResponse.json({ error: `Invalid Team Code "${cleanCode}". No active team found with this 5-digit code for this event.` }, { status: 404 });
        }

        // Department Security Check for Sports Team & Duo Events
        if (event.category === 'sports') {
          const leaderBranch = leaderUser?.branch || (teamObj ? users.find(u => u.email.toLowerCase() === teamObj.leaderEmail.toLowerCase())?.branch : null);
          const userBranch = user.branch?.trim().toLowerCase();
          const targetBranch = leaderBranch?.trim().toLowerCase();

          if (targetBranch && userBranch && userBranch !== targetBranch) {
            return NextResponse.json({
              error: `Department Security Violation: This sports team belongs to the ${leaderBranch} department. Only ${leaderBranch} students are permitted to join.`
            }, { status: 400 });
          }
        }

        const maxTeamCapacity = event.type === 'duo' ? 2 : (event.maxTeamSize || 5);
        const currentMemberCount = teamObj?.members.length ?? (leaderUser ? 1 : 0);
        if (currentMemberCount >= maxTeamCapacity) {
          const teamDisplayName = teamObj?.teamName || leaderUser?.registrationDetails?.[eventId]?.teamName || `Team-${cleanCode}`;
          return NextResponse.json({ error: `Team "${teamDisplayName}" is already full! Maximum ${maxTeamCapacity} players allowed per team.` }, { status: 400 });
        }

        // Prevent duplicate join from same user
        const alreadyMember = (teamObj?.members || []).some(
          (m: any) => (m.email || '').toLowerCase() === user.email.toLowerCase()
        );
        if (alreadyMember) {
          return NextResponse.json({ error: `You have already joined this team!` }, { status: 400 });
        }

        let teamName = detail?.teamName || teamObj?.teamName || leaderUser?.registrationDetails?.[eventId]?.teamName || `Team-${cleanCode}`;
        const currentPayStatus = teamObj?.paymentStatus || leaderUser?.registrationDetails?.[eventId]?.paymentStatus || 'pending_members';

        const newMemberEntry = { name: user.fullName, rollNo: user.rollNo, email: user.email };

        user.registrationDetails[eventId] = {
          phoneNo: detail?.phoneNo || user.phoneNo || '',
          teamName: teamName,
          teamCode: cleanCode,
          status: currentPayStatus === 'paid' ? 'confirmed' : 'pending_acceptance',
          paymentStatus: currentPayStatus === 'paid' ? 'paid' : 'ready_for_payment',
          teammates: []
        };
        (user.registrationDetails[eventId] as any).isLeader = false;

        if (teamObj) {
          if (!teamObj.members.some((m: any) => (m.email || '').toLowerCase() === user.email.toLowerCase())) {
            teamObj.members.push(newMemberEntry);
          }

          // Check if team is now full
          const isNowFull = teamObj.members.length >= maxTeamCapacity;
          if (isNowFull && teamObj.paymentStatus !== 'paid') {
            teamObj.paymentStatus = 'ready_for_payment';
          }
          await saveTeamToDb(teamObj);
        }

        // Also keep the leader's teammate list in sync so the profile UI can show roster progress
        if (leaderUser && leaderUser.registrationDetails?.[eventId]) {
          const leaderDetail = leaderUser.registrationDetails[eventId];
          const existingTeammates: any[] = (leaderDetail.teammates as any[]) || [];
          const alreadyCounted = existingTeammates.some(
            (tm: any) => (tm.email || '').toLowerCase() === user.email.toLowerCase()
          );
          if (!alreadyCounted) {
            leaderDetail.teammates = [...existingTeammates, newMemberEntry];
          }
          if ((leaderDetail as any).isLeader !== false && (leaderUser.registrationDetails[eventId] as any).isLeader !== false) {
            (leaderUser.registrationDetails[eventId] as any).isLeader = true;
          }
          if (teamObj && teamObj.members.length >= maxTeamCapacity) {
            leaderDetail.paymentStatus = 'ready_for_payment';
          }
        }

        // Joining a team does not consume a new team slot (only team creation does)
        // event.registeredCount++;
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

        const teamName = (event.category === 'sports' ? (user.branch || detail?.teamName) : detail?.teamName) || `${user.fullName}'s Team`;
        const leaderPhone = detail?.phoneNo || user.phoneNo || '';
        const teammates = detail?.teammates || [];
        const substitutes = detail?.substitutes || [];
        const maxTeamCapacity = event.type === 'duo' ? 2 : (event.maxTeamSize || 5);

        // 1. Check team size limits
        if (teammates.length + 1 > maxTeamCapacity) {
          return NextResponse.json({
            error: `Team size exceeds event limit of ${maxTeamCapacity} players.`
          }, { status: 400 });
        }

        const leaderBranch = user.branch?.trim().toLowerCase() || '';

        // 2. Validate teammates and substitutes
        const uniqueMembers = new Set<string>();
        uniqueMembers.add(user.rollNo.trim().toUpperCase());
        uniqueMembers.add(user.email.trim().toLowerCase());

        for (const tm of [...teammates, ...substitutes]) {
          const name = tm.name?.trim();
          const roll = tm.rollNo?.trim().toUpperCase();
          
          if (!name || !roll) continue;

          // Check if adding self
          if (roll === user.rollNo.trim().toUpperCase()) {
            return NextResponse.json({
              error: `You cannot add yourself (${user.fullName}) as a teammate or substitute.`
            }, { status: 400 });
          }

          // Check for duplicate members
          if (uniqueMembers.has(roll)) {
            return NextResponse.json({
              error: `Duplicate team member detected: Roll No ${roll}.`
            }, { status: 400 });
          }
          uniqueMembers.add(roll);

          // Find student account to verify branch for sports events only
          const tmAccount = users.find(u => u.rollNo?.trim().toUpperCase() === roll);
          if (tmAccount && event.category === 'sports') {
            const tmBranch = tmAccount.branch?.trim().toLowerCase() || '';
            if (tmBranch && leaderBranch && tmBranch !== leaderBranch) {
              return NextResponse.json({
                error: `Department Security Violation: ${tmAccount.fullName} (${tmAccount.branch}) belongs to a different department than you (${user.branch}). For sports events, all members must belong to the same department.`
              }, { status: 400 });
            }
          }
        }

        user.registrationDetails[eventId] = {
          phoneNo: leaderPhone,
          teamName: teamName,
          teamCode: randomCode,
          status: 'pending_acceptance',
          paymentStatus: 'pending_members',
          teammates: teammates,
          substitutes: substitutes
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

        // Sync registration to every teammate and substitute's user account in DB & Supabase
        const allRoster = [...(detail?.teammates || []), ...(detail?.substitutes || [])];
        for (const tm of allRoster) {
          const tmRoll = (tm.rollNo || '').trim().toUpperCase();
          const tmEmail = (tm.email || '').trim().toLowerCase();
          const tmAccount = users.find(u => 
            (tmRoll && u.rollNo?.trim().toUpperCase() === tmRoll) ||
            (tmEmail && u.email?.trim().toLowerCase() === tmEmail)
          );

          if (tmAccount && tmAccount.email !== user.email) {
            if (!tmAccount.registeredEvents) tmAccount.registeredEvents = [];
            if (!tmAccount.registeredEvents.includes(eventId)) {
              tmAccount.registeredEvents.push(eventId);
            }
            if (!tmAccount.registrationDetails) tmAccount.registrationDetails = {};
            tmAccount.registrationDetails[eventId] = {
              phoneNo: tmAccount.phoneNo || '',
              teamName: teamName,
              teamCode: randomCode,
              status: 'pending_acceptance',
              paymentStatus: 'pending_members',
              teammates: []
            };
            (tmAccount.registrationDetails[eventId] as any).isLeader = false;
            await saveUserToDb(tmAccount);

            if (isSupabaseConfigured) {
              try {
                await supabaseAdmin.from('event_registrations').upsert({
                  user_email: tmAccount.email,
                  roll_no: tmAccount.rollNo,
                  event_id: eventId,
                  phone_no: tmAccount.phoneNo || '',
                  team_name: teamName,
                  status: 'pending_acceptance',
                  teammates: []
                }, { onConflict: 'user_email,event_id' });
              } catch (e) {
                // continue cleanly if upsert handled
              }
            }
          }
        }

        event.registeredCount++;
      } else {
        // Solo event - requires payment via Razorpay or campus desk to mark as paid
        user.registrationDetails[eventId] = {
          phoneNo: detail?.phoneNo || user.phoneNo || '',
          status: 'pending_payment',
          paymentStatus: 'unpaid'
        };
        event.registeredCount++;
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
            status: user.registrationDetails?.[eventId]?.status || 'confirmed',
            teammates: detail?.teammates || []
          });
        } else {
          await supabaseAdmin.from('event_registrations')
            .delete()
            .eq('user_email', user.email)
            .eq('event_id', eventId);
        }

        // If user is part of a team, keep Supabase `teams` row in sync with the latest members list & payment status
        const joinedTeamCode = user.registrationDetails?.[eventId]?.teamCode;
        if (joinedTeamCode && isRegistering) {
          const refreshedTeam = teams.find((t: any) => t.teamCode === joinedTeamCode);
          if (refreshedTeam) {
            await supabaseAdmin.from('teams').upsert({
              team_code: refreshedTeam.teamCode,
              team_name: refreshedTeam.teamName,
              event_id: refreshedTeam.eventId,
              leader_email: refreshedTeam.leaderEmail,
              leader_phone: refreshedTeam.leaderPhone,
              payment_status: refreshedTeam.paymentStatus,
              members: refreshedTeam.members,
              substitutes: refreshedTeam.substitutes,
              created_at: refreshedTeam.createdAt
            }, { onConflict: 'team_code' });
          }
        }
      } catch (err) {
        console.error('Failed to sync event registration table with Supabase:', err);
      }
    }

    // Automatically send registered events status summary email to user
    if (mode !== 'unregister') {
      try {
        const allEvents = await getEventsFromDb();
        const userEventIds = user.registeredEvents || [];
        const eventsList = userEventIds.map((eventId) => {
          const ev = allEvents.find((e) => e.id === eventId);
          const detail = user.registrationDetails?.[eventId];
          return {
            id: eventId,
            title: ev?.title || eventId,
            category: ev?.category || 'Event',
            day: ev?.day,
            date: ev?.date,
            time: ev?.time,
            venue: ev?.venue,
            teamName: detail?.teamName,
            teamCode: detail?.teamCode,
            status: detail?.status || 'confirmed',
            paymentStatus: detail?.paymentStatus || 'unpaid',
            price: ev?.price,
            whatsappLink: ev?.whatsappLink
          };
        });

        // Fire and forget email dispatch in background
        void sendRegisteredEventsEmail({
          to: user.email,
          fullName: user.fullName,
          rollNo: user.rollNo,
          branch: user.branch || 'GENERAL',
          eventsList
        });
      } catch (emailErr) {
        console.error('Failed to trigger automatic registration email:', emailErr);
      }
    }

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Registration failed' }, { status: 500 });
  }
}
