import { NextResponse } from 'next/server';
import { getAuditLogsFromDb } from '../../../lib/db';
import { verifyAdminAuth } from '../../../lib/auth';

export async function GET(request: Request) {
  try {
    verifyAdminAuth(request);
    const logs = await getAuditLogsFromDb();
    return NextResponse.json({ success: true, logs });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin privileges required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to fetch audit logs.' }, { status: 500 });
  }
}
