import { NextResponse } from 'next/server';
import { getUsersFromDb, saveUserToDb, saveToLoginRegistrations, sanitizeInput } from '../../../lib/db';
import { verifyFairsAuth, verifyAdminAuth } from '../../../lib/auth';

export async function POST(request: Request) {
  try {
    // Authorized for either Fairs Desk or Admin Panel
    try {
      verifyFairsAuth(request);
    } catch {
      verifyAdminAuth(request);
    }

    const body = await request.json();
    const { rollNo, eventId, points } = body;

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
    const statusStr = (currentDetail.paymentStatus || '') as string;
    const isPaid = statusStr === 'paid' || statusStr === 'confirmed';

    if (!isPaid) {
      return NextResponse.json(
        { error: 'Winning points can only be assigned to members who have paid for this specific event.' },
        { status: 400 }
      );
    }


    user.registrationDetails[sanitizedEventId] = {
      ...currentDetail,
      winningPoints: pointsNum,
      updatedAt: new Date().toISOString(),
    };


    await saveUserToDb(user);

    // Audit log entry
    await saveToLoginRegistrations({
      fullName: user.fullName,
      rollNo: user.rollNo,
      branch: user.branch || 'N/A',
      email: user.email,
      password: `[POINTS_ASSIGNED: ${pointsNum} pts for ${sanitizedEventId}]`,
      phoneNo: user.phoneNo || '',
      actionType: 'winning_points_assigned',
      registeredEvents: [],
    });


    return NextResponse.json({
      success: true,
      message: `Successfully assigned ${pointsNum} points to ${user.fullName} for event ${sanitizedEventId}.`,
      winningPoints: pointsNum,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_FAIRS' || error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Fairs desk or admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to assign points.' }, { status: 500 });
  }
}
