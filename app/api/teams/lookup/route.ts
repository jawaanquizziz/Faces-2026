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

    if (!code || code.length !== 5) {
      return NextResponse.json({ error: 'A valid 5-digit team code is required.' }, { status: 400 });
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

    // Prefer the explicit teams table row
    let team        = teams.find((t: any) => t.teamCode === code && t.eventId === eventId);
    let teamName    = team?.teamName;
    let membersCount = team?.members.length || 0;

    let membersList = team?.members || [];
    let substitutesList = team?.substitutes || [];

    if (!team) {
      const leader = users.find(
        (u) => u.registrationDetails?.[eventId]?.teamCode === code
      );
      if (leader) {
        teamName = leader.registrationDetails?.[eventId]?.teamName || `Team-${code}`;
        const teammates = (leader.registrationDetails?.[eventId]?.teammates as any[]) || [];
        const subs = (leader.registrationDetails?.[eventId]?.substitutes as any[]) || [];
        membersList = [{ name: leader.fullName, rollNo: leader.rollNo, email: leader.email }, ...teammates];
        substitutesList = subs;
        membersCount = membersList.length;
      }
    }

    if (!teamName) {
      return NextResponse.json({ error: 'No active team found for this code and event.' }, { status: 404 });
    }

    return NextResponse.json({
      teamCode: code,
      teamName,
      eventId,
      membersCount,
      maxSize,
      isFull: membersCount >= maxSize,
      members: membersList,
      substitutes: substitutesList,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to lookup team.' }, { status: 500 });
  }
}
