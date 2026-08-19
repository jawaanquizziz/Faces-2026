import { NextResponse } from 'next/server';
import { getUsersFromDb, getEventsFromDb, getTeamsFromDb } from '../../../lib/db';
import { verifyFairsAuth } from '../../../lib/auth';

export async function GET(request: Request) {
  try {
    verifyFairsAuth(request);

    const { searchParams } = new URL(request.url);
    const query = (
      searchParams.get('query') ||
      searchParams.get('rollNo') ||
      searchParams.get('q') ||
      ''
    ).trim();

    if (!query) {
      return NextResponse.json({ error: 'Search query or roll number is required.' }, { status: 400 });
    }

    const [users, events, teams] = await Promise.all([
      getUsersFromDb(),
      getEventsFromDb(),
      getTeamsFromDb(),
    ]);

    const qUpper = query.toUpperCase();

    // 1. Search for exact roll number match first
    let user = users.find((u) => u.rollNo?.toUpperCase() === qUpper);

    // 2. If no exact roll match, perform multi-field search across rollNo, fullName, phoneNo
    if (!user) {
      const qLower = query.toLowerCase();
      const matches = users.filter((u) => {
        const rollMatch  = u.rollNo?.toUpperCase().includes(qUpper);
        const nameMatch  = u.fullName?.toLowerCase().includes(qLower);
        const phoneMatch = u.phoneNo?.includes(query);
        return rollMatch || nameMatch || phoneMatch;
      });

      if (matches.length === 0) {
        return NextResponse.json(
          { error: `No student found matching "${query}".` },
          { status: 404 },
        );
      }

      if (matches.length === 1) {
        user = matches[0];
      } else {
        const suggestions = matches.slice(0, 10).map((u) => ({
          fullName:              u.fullName,
          rollNo:                u.rollNo,
          branch:                u.branch,
          email:                 u.email,
          phoneNo:               u.phoneNo || '',
          registeredEventsCount: (u.registeredEvents || []).length,
        }));
        return NextResponse.json({ suggestions });
      }
    }

    // Build enriched event list for the matched user
    const registeredEventIds = user.registeredEvents || [];
    const enrichedEvents = registeredEventIds
      .map((eventId) => {
        const event = events.find((e) => e.id === eventId);
        if (!event) return null;
        const detail = (user!.registrationDetails?.[eventId] || {}) as any;

        return {
          id:            event.id,
          title:         event.title,
          category:      event.category,
          day:           event.day,
          date:          event.date,
          time:          event.time,
          venue:         event.venue,
          type:          event.type,
          price:         event.price || 0,
          paymentStatus: detail.paymentStatus || 'pending',
          winningPoints: detail.winningPoints || 0,
          gamePlays:     detail.gamePlays || (detail.paymentStatus === 'paid' ? 1 : 0),
          rushManiaPoints: detail.rushManiaPoints || {},
        };
      })
      .filter(Boolean);

    return NextResponse.json({
      user: {
        fullName:            user.fullName,
        rollNo:              user.rollNo,
        branch:              user.branch,
        email:               user.email,
        phoneNo:             user.phoneNo || '',
        registrationDetails: user.registrationDetails || {},
      },
      events: enrichedEvents,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_FAIRS') {
      return NextResponse.json({ error: 'Unauthorized: Fairs desk or admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to fetch student data.' }, { status: 500 });
  }
}
