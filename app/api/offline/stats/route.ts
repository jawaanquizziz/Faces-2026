import { NextResponse } from 'next/server';
import { getUsersFromDb, getEventsFromDb } from '../../../lib/db';
import { verifyOfflineDeskAuth } from '../../../lib/auth';

export async function GET(request: Request) {
  try {
    verifyOfflineDeskAuth(request);

    const [users, events] = await Promise.all([getUsersFromDb(), getEventsFromDb()]);

    const priceMap: Record<string, number | undefined> = {};
    const eventStatsMap: Record<string, {
      id:           string;
      title:        string;
      price:        number;
      paidCount:    number;
      cashCollected: number;
      pendingCount: number;
      pendingCash:  number;
    }> = {};

    events.forEach(e => {
      priceMap[e.id] = e.price;
      eventStatsMap[e.id] = {
        id:            e.id,
        title:         e.title,
        price:         e.price ?? 0,
        paidCount:     0,
        cashCollected: 0,
        pendingCount:  0,
        pendingCash:   0,
      };
    });

    let totalCashCollected        = 0;
    let totalOfflineCashCollected = 0;
    let totalPaidCount            = 0;
    let totalPendingCash          = 0;
    let totalPendingCount         = 0;

    users.forEach(u => {
      if (!u.registeredEvents) return;
      u.registeredEvents.forEach(eventId => {
        const detail = u.registrationDetails?.[eventId];
        // Avoid double counting non-leader team members
        if (detail?.isLeader === false) return;

        const price  = priceMap[eventId] !== undefined ? priceMap[eventId] : 150;
        const isPaid = detail?.paymentStatus === 'paid';

        if (isPaid) {
          totalCashCollected        += price!;
          totalOfflineCashCollected += price!;
          totalPaidCount            += 1;
          if (eventStatsMap[eventId]) {
            eventStatsMap[eventId].paidCount    += 1;
            eventStatsMap[eventId].cashCollected += price!;
          }
        } else {
          totalPendingCash  += price!;
          totalPendingCount += 1;
          if (eventStatsMap[eventId]) {
            eventStatsMap[eventId].pendingCount += 1;
            eventStatsMap[eventId].pendingCash  += price!;
          }
        }
      });
    });

    const eventBreakdown = Object.values(eventStatsMap).filter(
      e => e.paidCount > 0 || e.pendingCount > 0
    );

    return NextResponse.json({
      success: true,
      totalCashCollected,
      totalOfflineCashCollected,
      totalPaidCount,
      totalPendingCash,
      totalPendingCount,
      eventBreakdown,
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_DESK') {
      return NextResponse.json({ error: 'Unauthorized: Offline desk or admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || 'Failed to fetch offline stats' }, { status: 500 });
  }
}
