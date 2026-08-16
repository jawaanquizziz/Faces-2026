import { NextResponse } from 'next/server';
import { verifyAdminAuth } from '../../../../lib/auth';
import { forceSyncLocalDbToSupabase } from '../../../../lib/sync/supabase-sync';

/**
 * POST /api/admin/backup/sync-cloud
 * Allows an admin to trigger an off-peak manual cloud backup to Supabase.
 */
export async function POST(request: Request) {
  try {
    verifyAdminAuth(request);

    const result = await forceSyncLocalDbToSupabase();

    return NextResponse.json({
      success: true,
      message: 'Off-peak batch cloud backup completed successfully.',
      timestamp: new Date().toISOString(),
      details: result,
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin privileges required.' }, { status: 401 });
    }
    return NextResponse.json(
      { error: err.message || 'Failed to sync database to Supabase Cloud.' },
      { status: 500 }
    );
  }
}
