import { NextResponse } from 'next/server';
import { getEventsFromDb, getTeamsFromDb, getUsersFromDb } from '../../../lib/db';
import { verifyUserAuth } from '../../../lib/auth';

export async function GET(request: Request) {
  try {
    // Require a logged-in student — prevents anonymous team code enumeration
    try {
      verifyUserAuth(request);
    } catch {
      return NextResponse.json({ error: 'Unauthorized: Please log in to look up team codes.' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const code    = (searchParams.get('code')    || '').trim();
    const eventId = (searchParams.get('eventId') || '').trim();
    const rollNo  = (searchParams.get('rollNo')  || '').trim();

    if (!code && !rollNo) {
      return NextResponse.json({ error: 'Team code or roll number is required.' }, { status: 400 });
    }
    if (!eventId) {
      return NextResponse.json({ error: 'Event ID is required.' }, { status: 400 });
    }

    const [events, teams, users] = await Promise.all([
      getEventsFromDb(),
      getTeamsFromDb(),
      getUsersFromDb(),
    ]);

    const event = events.find((e) => e.id === eventId);
    if (!event) {
      return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
    }

    const maxSize = event.type === 'duo' ? 2 : (event.maxTeamSize || 5);

    // Prefer explicit teams table row
    let team = teams.find((t: any) => 
      t.eventId === eventId && (
        (code && t.teamCode === code) ||
        (rollNo && (
          t.leaderEmail?.toLowerCase() === rollNo.toLowerCase() ||
          t.members?.some((m: any) => (m.rollNo || '').toUpperCase() === rollNo.toUpperCase() || (m.email || '').toLowerCase() === rollNo.toLowerCase()) ||
          t.substitutes?.some((s: any) => (s.rollNo || '').toUpperCase() === rollNo.toUpperCase() || (s.email || '').toLowerCase() === rollNo.toLowerCase())
        ))
      )
    );

    let teamCode = team?.teamCode || code;
    let teamName = team?.teamName;
    let membersList = team?.members || [];
    let substitutesList = team?.substitutes || [];

    let leaderUser: any = null;

    // Fallback to searching user profiles if not found in teams table
    if (!team) {
      const targetUser = users.find(
        (u) => 
          (code && u.registrationDetails?.[eventId]?.teamCode === code) ||
          (rollNo && (u.rollNo?.toUpperCase() === rollNo.toUpperCase() || u.email?.toLowerCase() === rollNo.toLowerCase()))
      );

      if (targetUser) {
        const detail = targetUser.registrationDetails?.[eventId];
        teamCode = detail?.teamCode || code;
        teamName = detail?.teamName || (teamCode ? `Team-${teamCode}` : undefined);
        const teammates = (detail?.teammates as any[]) || [];
        const subs = (detail?.substitutes as any[]) || [];

        leaderUser = (detail as any)?.isLeader !== false
          ? targetUser
          : users.find(u => u.registrationDetails?.[eventId]?.teamCode === teamCode && (u.registrationDetails?.[eventId] as any)?.isLeader !== false);

        if (leaderUser) {
          const leaderTeammates = (leaderUser.registrationDetails?.[eventId]?.teammates as any[]) || [];
          const leaderSubs = (leaderUser.registrationDetails?.[eventId]?.substitutes as any[]) || [];
          membersList = [{ name: leaderUser.fullName, rollNo: leaderUser.rollNo, email: leaderUser.email }, ...leaderTeammates];
          substitutesList = leaderSubs;
        } else {
          membersList = [{ name: targetUser.fullName, rollNo: targetUser.rollNo, email: targetUser.email }, ...teammates];
          substitutesList = subs;
        }
      }
    }

    if (!teamName) {
      return NextResponse.json({ teamFound: false, error: 'No active team found for this code/student and event.' }, { status: 200 });
    }

    const membersCount = membersList.length;
    const teamPaymentStatus = team?.paymentStatus || leaderUser?.registrationDetails?.[eventId]?.paymentStatus || 'unpaid';

    return NextResponse.json({
      teamCode,
      teamName,
      eventId,
      membersCount,
      maxSize,
      isFull: membersCount >= maxSize,
      paymentStatus: teamPaymentStatus,
      members: membersList,
      substitutes: substitutesList,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to lookup team.' }, { status: 500 });
  }
}
