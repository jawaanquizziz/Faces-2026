import { NextResponse } from 'next/server';
import { getUserProfileFromDb } from '../../lib/db';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rollNo = url.searchParams.get('rollNo');
  if (!rollNo) {
    return NextResponse.json({ error: 'Missing rollNo parameter' }, { status: 400 });
  }
  const profile = await getUserProfileFromDb(rollNo);
  if (!profile) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  const { password: _, ...safeProfile } = profile;
  return NextResponse.json({ success: true, profile: safeProfile }, { status: 200 });
}
