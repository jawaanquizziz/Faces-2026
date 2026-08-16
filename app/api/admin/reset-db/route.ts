import { NextResponse } from 'next/server';
import { verifyAdminAuth } from '../../../lib/auth';
import { query, withTransaction, isPgConfigured } from '../../../lib/pg';
import { supabaseAdmin, isSupabaseConfigured } from '../../../lib/supabase/admin';
import { invalidateCache } from '../../../lib/redis';

export async function POST(request: Request) {
  try {
    verifyAdminAuth(request);

    let pgSuccess = false;
    let supabaseSuccess = false;

    // 1. Wipe Postgres local database
    if (isPgConfigured) {
      try {
        await withTransaction(async (client) => {
          await client.query('DELETE FROM public.teams');
          await client.query('DELETE FROM public.event_registrations');
          await client.query('DELETE FROM public.login_registrations');
          await client.query('DELETE FROM public.profiles WHERE role != $1', ['admin']);
          await client.query('UPDATE public.events SET registered_count = 0');
        });
        pgSuccess = true;
      } catch (err: any) {
        console.error('[reset-db] Postgres wipe error:', err.message);
      }
    }

    // 2. Wipe Supabase Cloud database
    if (isSupabaseConfigured) {
      try {
        await supabaseAdmin.from('teams').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabaseAdmin.from('event_registrations').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabaseAdmin.from('login_registrations').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabaseAdmin.from('profiles').delete().neq('role', 'admin');
        await supabaseAdmin.from('events').update({ registered_count: 0 }).neq('id', 'none');
        supabaseSuccess = true;
      } catch (err: any) {
        console.error('[reset-db] Supabase wipe error:', err.message);
      }
    }

    // 3. Clear Redis cache
    await Promise.all([
      invalidateCache('cache:users:all'),
      invalidateCache('cache:teams:all'),
      invalidateCache('cache:events:all'),
    ]);

    return NextResponse.json({
      success: true,
      message: 'All user data records, teams, and event registrations have been completely wiped. Database is now fresh.',
      pgSuccess,
      supabaseSuccess,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to reset database' }, { status: 500 });
  }
}
