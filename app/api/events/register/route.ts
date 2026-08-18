import { NextResponse } from 'next/server';
import { 
  getUsersFromDb, 
  getEventsFromDb, 
  getTeamsFromDb, 
  saveUserToDb, 
  saveEventToDb, 
  saveTeamToDb,
  deleteTeamFromDb,
  removePlayerFromTeamInDb,
  getPaymentSettingsFromDb
} from '../../../lib/db';
import { TeamItem } from '../../../lib/mockDb';
import { verifyUserAuth } from '../../../lib/auth';
import { sendRegisteredEventsEmail } from '../../../lib/email';

export async function POST(request: Request) {
  try {
    const paymentSettings = await getPaymentSettingsFromDb();
    // Require a valid student session
    let authUser: { rollNo: string; email: string };
    try {
      authUser = verifyUserAuth(request);
    } catch {
      return NextResponse.json({ error: 'Unauthorized: Please log in to register for events.' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { eventId, email, detail, mode, teamCodeToJoin } = body || {};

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
    } else if (!isRegistering) {
      if (mode === 'unregister') {
        const prevDetail = user.registrationDetails?.[eventId];
        const teamCode = prevDetail?.teamCode;
        const teamObj = teamCode ? teams.find(t => t.teamCode === teamCode && t.eventId === eventId) : null;
        const isTeamPaid = teamObj?.paymentStatus === 'paid';
        if (prevDetail?.paymentStatus === 'paid' || isTeamPaid) {
          return NextResponse.json({
            error: 'You cannot unregister from this event because your payment has already been completed and confirmed.'
          }, { status: 400 });
        }

        // --- Step 1: Clean up the primary user's own registration data ---
        user.registeredEvents.splice(registeredIndex, 1);
        if (user.registrationDetails) {
          delete user.registrationDetails[eventId];
        }

        const isTeamMemberNotLeader = !!(prevDetail?.teamCode && (prevDetail as any)?.isLeader === false);

        if (prevDetail?.teamCode) {
          const isLeader = !isTeamMemberNotLeader;
          if (isLeader) {
            // --- Step 2a (Leader): Delete the team record from DB ---
            await deleteTeamFromDb(prevDetail.teamCode);

            // --- Step 3a (Leader): Cascade-wipe all teammates' registrations ---
            for (const u of users) {
              if (u.email.toLowerCase() !== user.email.toLowerCase() &&
                  u.registrationDetails?.[eventId]?.teamCode === prevDetail.teamCode) {
                if (u.registeredEvents) {
                  u.registeredEvents = u.registeredEvents.filter((id) => id !== eventId);
                }
                if (u.registrationDetails) {
                  delete u.registrationDetails[eventId];
                }
                await saveUserToDb(u);
              }
            }
          } else {
            // --- Step 2b (Teammate): Remove from the team table roster ---
            try {
              await removePlayerFromTeamInDb(prevDetail.teamCode, user.rollNo);
            } catch (e) {
              console.error('Failed to remove player from team record:', e);
            }

            // --- Step 3b (Teammate): Remove from leader's teammate/substitute list ---
            const leaderUser = users.find((u) =>
              u.registrationDetails?.[eventId]?.teamCode === prevDetail.teamCode &&
              (u.registrationDetails?.[eventId] as any)?.isLeader !== false
            );
            if (leaderUser && leaderUser.registrationDetails?.[eventId]) {
              const lDetail = leaderUser.registrationDetails[eventId];
              lDetail.teammates = (lDetail.teammates || []).filter(
                (m: any) => (m.rollNo || '').trim().toUpperCase() !== user.rollNo.toUpperCase()
              );
              lDetail.substitutes = (lDetail.substitutes || []).filter(
                (s: any) => (s.rollNo || '').trim().toUpperCase() !== user.rollNo.toUpperCase()
              );
              await saveUserToDb(leaderUser);
            }
          }
        }

        // --- Step 4: Save the primary user AFTER all cascades, so the DB
        //     live-count query in getEventsFromDb sees the cleaned-up state ---
        await saveUserToDb(user);

        // --- Step 5: Update the event slot count ---
        // Solo / duo / team-leader cancel → free one slot
        // Teammate just leaving         → team slot still occupied, do NOT decrement
        if (!isTeamMemberNotLeader) {
          event.registeredCount = Math.max(0, event.registeredCount - 1);
        }

        // Save event (also busts cache) so admin panel reflects correct slots immediately
        await saveEventToDb(event);

        // Return early for unregister — skip the generic save + email logic below
        return NextResponse.json(user);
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

        const isTeamPaid = (teamObj?.paymentStatus === 'paid') || (leaderUser?.registrationDetails?.[eventId]?.paymentStatus === 'paid');
        if (isTeamPaid) {
          return NextResponse.json({
            error: 'Locked: This team has already completed payment. New members cannot join a paid team.'
          }, { status: 400 });
        }

        // Department Security Check for Sports Team & Duo Events (excluding Duo)
        if (paymentSettings.enforceSameDepartment && event.category === 'sports' && event.type !== 'duo') {
          const leaderBranch = leaderUser?.branch || (teamObj ? users.find(u => u.email.toLowerCase() === teamObj.leaderEmail.toLowerCase())?.branch : null);
          const userBranch = user.branch?.trim().toLowerCase();
          const targetBranch = leaderBranch?.trim().toLowerCase();

          if (targetBranch && userBranch && userBranch !== targetBranch) {
            return NextResponse.json({
              error: `Department Security Violation: This sports team belongs to the ${leaderBranch} department. Only ${leaderBranch} students are permitted to join.`
            }, { status: 400 });
          }
        }

        const maxMainCapacity = event.type === 'duo' ? 2 : (event.maxTeamSize || 5);
        const maxSubCapacity = (event.type === 'solo' || event.type === 'duo' || event.category !== 'sports')
          ? 0
          : (event.maxSubstitutes !== undefined ? event.maxSubstitutes : 3);

        const currentMainCount = teamObj ? teamObj.members.length : (leaderUser ? 1 + ((leaderUser.registrationDetails?.[eventId]?.teammates as any[])?.length || 0) : 0);
        const currentSubCount = teamObj ? (teamObj.substitutes || []).length : ((leaderUser?.registrationDetails?.[eventId]?.substitutes as any[])?.length || 0);

        const isMainFull = currentMainCount >= maxMainCapacity;
        const isSubFull = currentSubCount >= maxSubCapacity;

        if (isMainFull && (maxSubCapacity === 0 || isSubFull)) {
          const teamDisplayName = teamObj?.teamName || leaderUser?.registrationDetails?.[eventId]?.teamName || `Team-${cleanCode}`;
          return NextResponse.json({
            error: `Team "${teamDisplayName}" is completely full! Maximum ${maxMainCapacity} main players${maxSubCapacity > 0 ? ` and ${maxSubCapacity} substitutes` : ''} allowed.`
          }, { status: 400 });
        }

        // Prevent duplicate join from same user
        const alreadyInMembers = (teamObj?.members || []).some(
          (m: any) => (m.email || '').toLowerCase() === user.email.toLowerCase() || (m.rollNo || '').toUpperCase() === user.rollNo.toUpperCase()
        );
        const alreadyInSubs = (teamObj?.substitutes || []).some(
          (s: any) => (s.email || '').toLowerCase() === user.email.toLowerCase() || (s.rollNo || '').toUpperCase() === user.rollNo.toUpperCase()
        );
        if (alreadyInMembers || alreadyInSubs) {
          return NextResponse.json({ error: `You have already joined this team!` }, { status: 400 });
        }

        let teamName = detail?.teamName || teamObj?.teamName || leaderUser?.registrationDetails?.[eventId]?.teamName || `Team-${cleanCode}`;
        const currentPayStatus = teamObj?.paymentStatus || leaderUser?.registrationDetails?.[eventId]?.paymentStatus || 'pending_members';

        const newMemberEntry = { name: user.fullName, rollNo: user.rollNo, email: user.email };
        const joinsAsSubstitute = isMainFull;

        user.registrationDetails[eventId] = {
          phoneNo: detail?.phoneNo || user.phoneNo || '',
          teamName: teamName,
          teamCode: cleanCode,
          status: currentPayStatus === 'paid' ? 'confirmed' : 'pending_acceptance',
          paymentStatus: currentPayStatus === 'paid' ? 'paid' : 'ready_for_payment',
          teammates: []
        };
        (user.registrationDetails[eventId] as any).isLeader = false;
        (user.registrationDetails[eventId] as any).isSubstitute = joinsAsSubstitute;

        if (teamObj) {
          if (joinsAsSubstitute) {
            teamObj.substitutes = teamObj.substitutes || [];
            if (!teamObj.substitutes.some((s: any) => (s.email || '').toLowerCase() === user.email.toLowerCase())) {
              teamObj.substitutes.push(newMemberEntry);
            }
          } else {
            if (!teamObj.members.some((m: any) => (m.email || '').toLowerCase() === user.email.toLowerCase())) {
              teamObj.members.push(newMemberEntry);
            }
          }

          // Check if main squad is full
          const isMainSquadFull = teamObj.members.length >= maxMainCapacity;
          if (isMainSquadFull && teamObj.paymentStatus !== 'paid') {
            teamObj.paymentStatus = 'ready_for_payment';
          }
          await saveTeamToDb(teamObj);
        }

        // Also keep the leader's teammate/substitute list in sync so profile UI shows full roster
        if (leaderUser && leaderUser.registrationDetails?.[eventId]) {
          const leaderDetail = leaderUser.registrationDetails[eventId];
          if (joinsAsSubstitute) {
            leaderDetail.substitutes = leaderDetail.substitutes || [];
            const alreadyCountedSub = (leaderDetail.substitutes as any[]).some(
              (s: any) => (s.email || '').toLowerCase() === user.email.toLowerCase()
            );
            if (!alreadyCountedSub) {
              leaderDetail.substitutes.push(newMemberEntry);
            }
          } else {
            const existingTeammates: any[] = (leaderDetail.teammates as any[]) || [];
            const alreadyCounted = existingTeammates.some(
              (tm: any) => (tm.email || '').toLowerCase() === user.email.toLowerCase()
            );
            if (!alreadyCounted) {
              leaderDetail.teammates = [...existingTeammates, newMemberEntry];
            }
          }

          if ((leaderDetail as any).isLeader !== false && (leaderUser.registrationDetails[eventId] as any).isLeader !== false) {
            (leaderUser.registrationDetails[eventId] as any).isLeader = true;
          }
          if (teamObj && teamObj.members.length >= maxMainCapacity) {
            leaderDetail.paymentStatus = 'ready_for_payment';
          }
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

          // Find student account to verify branch for sports events only (excluding Duo)
          const tmAccount = users.find(u => u.rollNo?.trim().toUpperCase() === roll);
          if (paymentSettings.enforceSameDepartment && tmAccount && event.category === 'sports' && event.type !== 'duo') {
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

        // Sync registration to every teammate and substitute's user account in DB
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

    // Automatically send registered events status summary email to user and all team members
    if (mode !== 'unregister') {
      try {
        const allEvents = await getEventsFromDb();
        const activeTeamCode = user.registrationDetails?.[eventId]?.teamCode;
        let recipientUsers = [user];

        if (activeTeamCode) {
          const latestUsers = await getUsersFromDb();
          const teamUsers = latestUsers.filter(u => 
            u.registrationDetails?.[eventId]?.teamCode === activeTeamCode
          );
          if (teamUsers.length > 0) {
            recipientUsers = teamUsers;
          }
        }

        for (const recipient of recipientUsers) {
          if (!recipient.email) continue;
          const userEventIds = recipient.registeredEvents || [];
          const eventsList = userEventIds.map((eId) => {
            const ev = allEvents.find((e) => e.id === eId);
            const detail = recipient.registrationDetails?.[eId];
            return {
              id: eId,
              title: ev?.title || eId,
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

          // Fire and forget email dispatch in background for each team member
          void sendRegisteredEventsEmail({
            to: recipient.email,
            fullName: recipient.fullName,
            rollNo: recipient.rollNo,
            branch: recipient.branch || 'GENERAL',
            eventsList
          });
        }
      } catch (emailErr) {
        console.error('Failed to trigger automatic registration email:', emailErr);
      }
    }

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Registration failed' }, { status: 500 });
  }
}
