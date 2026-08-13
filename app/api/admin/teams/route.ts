import { NextResponse } from 'next/server';
import { addPlayerToTeamInDb, removePlayerFromTeamInDb, getEventsFromDb, getUsersFromDb, getTeamsFromDb } from '../../../lib/db';
import { verifyAdminAuth } from '../../../lib/auth';

export async function POST(req: Request) {
  try {
    verifyAdminAuth(req);
    const body = await req.json();
    const { teamCode, player, isSubstitute, action } = body;

    if (!teamCode) {
      return NextResponse.json({ error: 'Team code is required.' }, { status: 400 });
    }

    if (action === 'remove') {
      if (!player?.rollNo) {
        return NextResponse.json({ error: 'Player roll number is required to remove player.' }, { status: 400 });
      }
      const updatedTeam = await removePlayerFromTeamInDb(teamCode, player.rollNo);
      return NextResponse.json({ success: true, team: updatedTeam });
    }

    // Default action: Add player
    if (!player || !player.name || !player.rollNo) {
      return NextResponse.json({ error: 'Player name and roll number are required.' }, { status: 400 });
    }

    // Validate department match for sports domain events if user exists or if department check is requested
    const teams = await getTeamsFromDb();
    const targetTeam = teams.find(t => t.teamCode === teamCode);
    if (targetTeam) {
      const events = await getEventsFromDb();
      const event = events.find(e => e.id === targetTeam.eventId);
      if (event && event.category === 'sports' && player.branch) {
        const users = await getUsersFromDb();
        const leader = users.find(u => u.email.toLowerCase() === targetTeam.leaderEmail.toLowerCase());
        const leaderBranch = leader?.branch || targetTeam.teamName;
        if (leaderBranch && player.branch.trim().toUpperCase() !== leaderBranch.trim().toUpperCase()) {
          return NextResponse.json({
            error: `Department Violation: This sports team belongs to ${leaderBranch}. Cannot add a player from ${player.branch}.`
          }, { status: 400 });
        }
      }
    }

    const updatedTeam = await addPlayerToTeamInDb(
      teamCode,
      { name: player.name.trim(), rollNo: player.rollNo.trim().toUpperCase(), email: player.email?.trim() },
      !!isSubstitute
    );

    return NextResponse.json({ success: true, team: updatedTeam });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || 'Failed to update team roster.' }, { status: 500 });
  }
}
