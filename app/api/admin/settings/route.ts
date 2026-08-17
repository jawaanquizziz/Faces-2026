import { NextResponse } from 'next/server';
import {
  getOfflineDeskPasswordFromDb,
  setOfflineDeskPasswordInDb,
  getFairsPasswordFromDb,
  setFairsPasswordInDb,
} from '../../../lib/db';
import { verifyAdminAuth } from '../../../lib/auth';

export async function GET(request: Request) {
  try {
    verifyAdminAuth(request);
    const [offlinePassword, fairsPassword] = await Promise.all([
      getOfflineDeskPasswordFromDb(),
      getFairsPasswordFromDb(),
    ]);
    return NextResponse.json({ offlinePassword, fairsPassword });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    verifyAdminAuth(request);
    const body = await request.json();
    const { offlinePassword, fairsPassword } = body;

    let updatedOffline: string | undefined;
    let updatedFairs: string | undefined;

    if (offlinePassword !== undefined) {
      if (typeof offlinePassword !== 'string' || !offlinePassword.trim()) {
        return NextResponse.json({ error: 'Offline desk password cannot be empty.' }, { status: 400 });
      }
      updatedOffline = offlinePassword.trim();
      await setOfflineDeskPasswordInDb(updatedOffline);
    }

    if (fairsPassword !== undefined) {
      if (typeof fairsPassword !== 'string' || !fairsPassword.trim()) {
        return NextResponse.json({ error: 'Fairs password cannot be empty.' }, { status: 400 });
      }
      updatedFairs = fairsPassword.trim();
      await setFairsPasswordInDb(updatedFairs);
    }

    const [currentOffline, currentFairs] = await Promise.all([
      getOfflineDeskPasswordFromDb(),
      getFairsPasswordFromDb(),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Settings updated successfully.',
      offlinePassword: currentOffline,
      fairsPassword: currentFairs,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Failed to update settings' },
      { status: 500 }
    );
  }
}


export async function PUT(request: Request) {
  return POST(request);
}
