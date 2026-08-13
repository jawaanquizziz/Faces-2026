import { NextResponse } from 'next/server';
import { getUsersFromDb, getEventsFromDb, getTeamsFromDb } from '../../../lib/db';
import { verifyOfflineDeskAuth } from '../../../lib/auth';

export async function GET(request: Request) {
  try {
    verifyOfflineDeskAuth(request);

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
          { error: `No student found matching "${query}". Ensure they registered online first.` },
          { status: 404 },
        );
      }

      if (matches.length === 1) {
        user = matches[0];
      } else {
        // Return suggestions list for multiple matches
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
        const event  = events.find((e) => e.id === eventId);
        if (!event) return null;
        const detail = (user!.registrationDetails?.[eventId] || {}) as any;

        let teamName    = detail.teamName    || null;
        let teamCode    = detail.teamCode    || null;
        let teammates   = detail.teammates   || [];
        let teamLeader: { fullName: string; rollNo: string; email: string; phoneNo: string } | null = null;
        let paymentStatus = detail.paymentStatus || 'pending';

        if (event.type !== 'solo' && teamCode) {
          const teamObj = teams.find((t: any) => t.teamCode === teamCode && t.eventId === eventId);
          if (teamObj) {
            teamName      = teamObj.teamName || teamName;
            paymentStatus = teamObj.paymentStatus === 'paid' ? 'paid' : paymentStatus;

            const leaderUser = users.find((u) => u.email.toLowerCase() === teamObj.leaderEmail?.toLowerCase());
            if (leaderUser) {
              teamLeader = {
                fullName: leaderUser.fullName,
                rollNo:   leaderUser.rollNo,
                email:    leaderUser.email,
                phoneNo:  leaderUser.phoneNo || teamObj.leaderPhone || '',
              };
            }
          }
        }

        if (event.type !== 'solo' && !teamLeader) {
          if (detail.isLeader || !detail.leaderEmail) {
            teamLeader = {
              fullName: user!.fullName,
              rollNo:   user!.rollNo,
              email:    user!.email,
              phoneNo:  user!.phoneNo || '',
            };
          }
        }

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
          paymentStatus,
          teamName,
          teamCode,
          teamLeader,
          teammates,
        };
      })
      .filter(Boolean);

    return NextResponse.json({
      user: {
        fullName: user.fullName,
        rollNo:   user.rollNo,
        branch:   user.branch,
        email:    user.email,
        phoneNo:  user.phoneNo || '',
      },
      events: enrichedEvents,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_DESK') {
      return NextResponse.json({ error: 'Unauthorized: Offline desk or admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to fetch student data.' }, { status: 500 });
  }
}
