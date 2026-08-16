import { query, withTransaction, isPgConfigured } from '../app/lib/pg';
import { supabaseAdmin, isSupabaseConfigured } from '../app/lib/supabase/admin';
import { invalidateCache } from '../app/lib/redis';

async function main() {
  console.log('----------------------------------------------------');
  console.log('🧹 STARTING COMPLETE DATABASE DATA RECORDS RESET 🧹');
  console.log('----------------------------------------------------');

  // 1. Reset Postgres Database
  if (isPgConfigured) {
    try {
      console.log('1️⃣ Wiping Postgres tables (teams, event_registrations, login_registrations, profiles)...');
      await withTransaction(async (client) => {
        await client.query('DELETE FROM public.teams');
        await client.query('DELETE FROM public.event_registrations');
        await client.query('DELETE FROM public.login_registrations');
        await client.query('DELETE FROM public.profiles WHERE role != $1 OR role IS NULL', ['admin']);
        await client.query('UPDATE public.events SET registered_count = 0');
      });
      console.log('✅ Postgres tables wiped & event registration counts reset to 0.');
    } catch (err: any) {
      console.error('❌ Postgres wipe error:', err.message);
    }
  } else {
    console.log('ℹ️ Postgres is not configured via DATABASE_URL.');
  }

  // 2. Reset Supabase Cloud Database
  if (isSupabaseConfigured) {
    try {
      console.log('2️⃣ Wiping Supabase Cloud tables...');
      await supabaseAdmin.from('teams').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabaseAdmin.from('event_registrations').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabaseAdmin.from('login_registrations').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabaseAdmin.from('profiles').delete().neq('role', 'admin');
      await supabaseAdmin.from('events').update({ registered_count: 0 }).neq('id', 'none');
      console.log('✅ Supabase Cloud tables wiped & event counts reset.');
    } catch (err: any) {
      console.error('❌ Supabase wipe error:', err.message);
    }
  } else {
    console.log('ℹ️ Supabase is not configured.');
  }

  // 3. Clear Redis Cache
  try {
    console.log('3️⃣ Invalidating Redis cache...');
    await Promise.all([
      invalidateCache('cache:users:all'),
      invalidateCache('cache:teams:all'),
      invalidateCache('cache:events:all'),
    ]);
    console.log('✅ Redis cache invalidated.');
  } catch (err: any) {
    console.error('❌ Redis error:', err.message);
  }

  console.log('----------------------------------------------------');
  console.log('✨ DATABASE DATA RECORDS CLEANED & RESET SUCCESSFULLY ✨');
  console.log('----------------------------------------------------');
  process.exit(0);
}

main().catch((err) => {
  console.error('Fatal error during database reset:', err);
  process.exit(1);
});
