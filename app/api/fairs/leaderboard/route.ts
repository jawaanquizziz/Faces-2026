import { NextResponse } from 'next/server';
import { getUsersFromDb, getEventsFromDb } from '../../../lib/db';
import { verifyFairsAuth, verifyAdminAuth } from '../../../lib/auth';

/**
 * GET /api/fairs/leaderboard
 *
 * Returns a ranked leaderboard of all Rush Mania participants (Day 1 + Day 2)
 * sorted descending by total winning points across ALL Rush Mania events.
 * Only includes participants with > 0 points.
 */
export async function GET(request: Request) {
  try {
    // Authorized for either Fairs Desk or Admin Panel
    try {
      verifyFairsAuth(request);
    } catch {
      verifyAdminAuth(request);
    }

    const [users, events] = await Promise.all([getUsersFromDb(), getEventsFromDb()]);

    // Find ALL Rush Mania event IDs (Day 1, Day 2, any variant)
    const rushManiaEventIds = events
      .filter(
        (e) =>
          e.title?.toLowerCase().includes('rush mania') ||
          e.id.includes('rush-mania')
      )
      .map((e) => e.id);

    interface LeaderboardEntry {
      fullName: string;
      rollNo: string;
      branch: string;
      totalPoints: number;
      subGamePoints: Record<string, number>;
    }

    const leaderboard: LeaderboardEntry[] = [];

    users.forEach((user) => {
      const details = user.registrationDetails || {};
      let userTotalPoints = 0;
      const mergedSubGamePoints: Record<string, number> = {};

      // Check each Rush Mania event the user might be registered for
      rushManiaEventIds.forEach((eventId) => {
        const detail = details[eventId] as any;
        if (!detail) return;

        const isPaid =
          detail.paymentStatus === 'paid' || detail.paymentStatus === 'confirmed';
        if (!isPaid) return;

        // If per-sub-game points exist, merge them
        if (detail.rushManiaPoints && typeof detail.rushManiaPoints === 'object') {
          Object.entries(detail.rushManiaPoints).forEach(([gameId, pts]) => {
            const numPts = typeof pts === 'number' ? pts : 0;
            mergedSubGamePoints[gameId] = (mergedSubGamePoints[gameId] || 0) + numPts;
            userTotalPoints += numPts;
          });
        } else if (typeof detail.winningPoints === 'number' && detail.winningPoints > 0) {
          // Fallback: legacy winningPoints (no sub-game breakdown)
          userTotalPoints += detail.winningPoints;
        }
      });

      // Also check if user is registered under event IDs that aren't in the events list
      // but contain 'rush-mania' (e.g. 'rush-mania-day1')
      Object.keys(details).forEach((eventId) => {
        if (rushManiaEventIds.includes(eventId)) return; // already counted
        if (!eventId.includes('rush-mania')) return;

        const detail = details[eventId] as any;
        if (!detail) return;

        const isPaid =
          detail.paymentStatus === 'paid' || detail.paymentStatus === 'confirmed';
        if (!isPaid) return;

        if (detail.rushManiaPoints && typeof detail.rushManiaPoints === 'object') {
          Object.entries(detail.rushManiaPoints).forEach(([gameId, pts]) => {
            const numPts = typeof pts === 'number' ? pts : 0;
            mergedSubGamePoints[gameId] = (mergedSubGamePoints[gameId] || 0) + numPts;
            userTotalPoints += numPts;
          });
        } else if (typeof detail.winningPoints === 'number' && detail.winningPoints > 0) {
          userTotalPoints += detail.winningPoints;
        }
      });

      if (userTotalPoints > 0) {
        leaderboard.push({
          fullName: user.fullName,
          rollNo: user.rollNo,
          branch: user.branch || '',
          totalPoints: userTotalPoints,
          subGamePoints: mergedSubGamePoints,
        });
      }
    });

    // Sort descending by total points
    leaderboard.sort((a, b) => b.totalPoints - a.totalPoints);

    return NextResponse.json({
      success: true,
      leaderboard,
      count: leaderboard.length,
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_FAIRS' || err.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized: Fairs desk or admin access required.' },
        { status: 401 }
      );
    }
    return NextResponse.json(
      { error: err.message || 'Failed to fetch leaderboard.' },
      { status: 500 }
    );
  }
}
