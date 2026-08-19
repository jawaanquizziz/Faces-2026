import { NextResponse } from 'next/server';
import { getUsersFromDb, getEventsFromDb } from '../../../lib/db';
import { verifyFairsAuth } from '../../../lib/auth';

export async function GET(request: Request) {
  try {
    verifyFairsAuth(request);

    const [users, events] = await Promise.all([getUsersFromDb(), getEventsFromDb()]);

    let totalRushManiaPlays = 0;
    let totalCashCollected = 0;
    let totalPointsAwarded = 0;
    let totalParticipants = 0;

    const dayWiseStats: Record<number, { day: number; plays: number; cash: number; points: number }> = {
      1: { day: 1, plays: 0, cash: 0, points: 0 },
      2: { day: 2, plays: 0, cash: 0, points: 0 },
      3: { day: 3, plays: 0, cash: 0, points: 0 },
    };

    users.forEach((user) => {
      let isParticipant = false;
      const details = user.registrationDetails || {};

      Object.keys(details).forEach((eventId) => {
        const detail = details[eventId] as any;
        const ev = events.find((e) => e.id === eventId);
        const isRushMania = ev?.title?.toLowerCase().includes('rush mania') || eventId.includes('rush-mania');

        // Prefer sub-game points breakdown, fall back to legacy winningPoints
        let points = 0;
        if (detail?.rushManiaPoints && typeof detail.rushManiaPoints === 'object') {
          points = Object.values(detail.rushManiaPoints as Record<string, number>).reduce(
            (sum: number, val: unknown) => sum + (typeof val === 'number' ? val : 0),
            0
          );
        } else {
          points = typeof detail?.winningPoints === 'number' ? detail.winningPoints : 0;
        }
        totalPointsAwarded += points;

        if (ev && dayWiseStats[ev.day]) {
          dayWiseStats[ev.day].points += points;
        }

        if (isRushMania && detail?.paymentStatus === 'paid') {
          isParticipant = true;
          const plays = detail.gamePlays || 1;
          const price = ev?.price || 30;
          const cash = plays * price;

          totalRushManiaPlays += plays;
          totalCashCollected += cash;

          if (ev && dayWiseStats[ev.day]) {
            dayWiseStats[ev.day].plays += plays;
            dayWiseStats[ev.day].cash += cash;
          }
        }
      });

      if (isParticipant) {
        totalParticipants++;
      }
    });

    return NextResponse.json({
      success: true,
      totalRushManiaPlays,
      totalCashCollected,
      totalPointsAwarded,
      totalParticipants,
      dayWiseStats: Object.values(dayWiseStats),
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_FAIRS') {
      return NextResponse.json({ error: 'Unauthorized: Fairs desk or admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || 'Failed to fetch fairs stats' }, { status: 500 });
  }
}
