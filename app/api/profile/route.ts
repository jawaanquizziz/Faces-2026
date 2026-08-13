import { NextResponse } from 'next/server';
import { getUserProfileFromDb } from '../../lib/db';
import { verifyUserAuth } from '../../lib/auth';

export async function GET(request: Request) {
  try {
    let authUser: { rollNo: string; email: string };
    try {
      authUser = verifyUserAuth(request);
    } catch {
      return NextResponse.json({ error: 'Unauthorized: Please log in to view your profile.' }, { status: 401 });
    }

    const url    = new URL(request.url);
    const rollNo = url.searchParams.get('rollNo');

    if (!rollNo) {
      return NextResponse.json({ error: 'Missing rollNo parameter' }, { status: 400 });
    }

    // Users can only fetch their own profile
    if (rollNo.toUpperCase() !== authUser.rollNo.toUpperCase()) {
      return NextResponse.json({ error: 'Forbidden: You can only view your own profile.' }, { status: 403 });
    }

    const profile = await getUserProfileFromDb(rollNo);
    if (!profile) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { password: _, ...safeProfile } = profile;
    return NextResponse.json({ success: true, profile: safeProfile }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch profile.' }, { status: 500 });
  }
}
