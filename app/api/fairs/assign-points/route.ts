import { NextResponse } from 'next/server';
import { getUsersFromDb, saveUserToDb, saveToLoginRegistrations, sanitizeInput } from '../../../lib/db';
import { verifyFairsAuth, verifyAdminAuth } from '../../../lib/auth';

/**
 * The 6 Rush Mania sub-games.  The fairs desk UI sends one of these IDs
 * as `subGameId` when assigning per-game points.
 */
const VALID_SUB_GAMES = [
  'ping-pong',
  'can-knockdown',
  'water-bottle-flip',
  'electric-buzz',
  'ring-toss',
  'basket-toss',
];

export async function POST(request: Request) {
  try {
    // Authorized for either Fairs Desk or Admin Panel
    try {
      verifyFairsAuth(request);
    } catch {
      verifyAdminAuth(request);
    }

    const body = await request.json();
    const { rollNo, eventId, points, subGameId } = body;

    const sanitizedRollNo = sanitizeInput(rollNo || '');
    const sanitizedEventId = sanitizeInput(eventId || '');
    const pointsNum = parseInt(points, 10);

    if (!sanitizedRollNo || !sanitizedEventId || isNaN(pointsNum)) {
      return NextResponse.json(
        { error: 'rollNo, eventId, and a valid numeric points value are required.' },
        { status: 400 }
      );
    }

    const users = await getUsersFromDb();
    const rollNoUpper = sanitizedRollNo.toUpperCase();
    const user = users.find((u) => u.rollNo?.toUpperCase() === rollNoUpper);

    if (!user) {
      return NextResponse.json({ error: 'Student profile not found.' }, { status: 404 });
    }

    if (!user.registrationDetails) {
      user.registrationDetails = {};
    }

    const currentDetail = user.registrationDetails[sanitizedEventId] || {};
    const statusStr = ((currentDetail.paymentStatus || currentDetail.status || '') as string).toLowerCase();
    const isRegistered =
      statusStr === 'paid' ||
      statusStr === 'confirmed' ||
      statusStr === 'ready_for_payment' ||
      statusStr === 'pending_members' ||
      (Array.isArray(user.registeredEvents) && user.registeredEvents.includes(sanitizedEventId));

    if (!isRegistered) {
      return NextResponse.json(
        { error: 'Winning points can only be assigned to students registered for this event.' },
        { status: 400 }
      );
    }

    // ── Sub-game points mode ────────────────────────────────────────────
    if (subGameId && VALID_SUB_GAMES.includes(subGameId)) {
      const existingSubPoints: Record<string, number> =
        (currentDetail as any).rushManiaPoints || {};

      existingSubPoints[subGameId] = pointsNum;

      // Recalculate total winning points = SUM of all sub-game points
      const totalWinningPoints = Object.values(existingSubPoints).reduce(
        (sum, val) => sum + (typeof val === 'number' ? val : 0),
        0
      );

      user.registrationDetails[sanitizedEventId] = {
        ...currentDetail,
        rushManiaPoints: existingSubPoints,
        winningPoints: totalWinningPoints,
        updatedAt: new Date().toISOString(),
      };
    } else {
      // ── Legacy mode (direct points assignment) ──────────────────────
      user.registrationDetails[sanitizedEventId] = {
        ...currentDetail,
        winningPoints: pointsNum,
        updatedAt: new Date().toISOString(),
      };
    }

    await saveUserToDb(user);

    // Audit log entry
    await saveToLoginRegistrations({
      fullName: user.fullName,
      rollNo: user.rollNo,
      branch: user.branch || 'N/A',
      email: user.email,
      password: `[POINTS_ASSIGNED: ${pointsNum} pts${subGameId ? ` (${subGameId})` : ''} for ${sanitizedEventId}]`,
      phoneNo: user.phoneNo || '',
      actionType: 'winning_points_assigned',
      registeredEvents: [],
    });

    return NextResponse.json({
      success: true,
      message: `Successfully assigned ${pointsNum} points${subGameId ? ` for ${subGameId}` : ''} to ${user.fullName}.`,
      winningPoints: (user.registrationDetails[sanitizedEventId] as any)?.winningPoints ?? pointsNum,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_FAIRS' || error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Fairs desk or admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to assign points.' }, { status: 500 });
  }
}
