/**
 * app/lib/sync/supabase-sync.ts
 *
 * Synchronization & Cloud Backup Layer — Supabase Cloud
 * Performs off-peak batch synchronization of local PostgreSQL database state into Supabase Cloud.
 */

import { query } from '../pg';
import { supabaseAdmin, isSupabaseConfigured } from '../supabase/admin';
import { invalidateCache } from '../redis';

export async function forceSyncLocalDbToSupabase(): Promise<{
  usersSynced: number;
  eventsSynced: number;
  teamsSynced: number;
  announcementsSynced: number;
}> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase cloud credentials are not configured.');
  }

  let usersSynced = 0;
  let eventsSynced = 0;
  let teamsSynced = 0;
  let announcementsSynced = 0;

  // 1. Sync profiles
  const { rows: users } = await query<any>('SELECT * FROM public.profiles');
  for (const u of users) {
    const { error } = await supabaseAdmin.from('profiles').upsert({
      full_name: u.full_name,
      roll_no: u.roll_no,
      branch: u.branch,
      email: u.email,
      phone_no: u.phone_no || '',
      password_hash: u.password_hash,
      role: u.role || 'student',
      registered_events: u.registered_events || [],
      registration_details: u.registration_details || {},
      last_login_at: u.last_login_at || new Date().toISOString(),
    }, { onConflict: 'email' });
    if (!error) usersSynced++;
  }

  // 2. Sync events
  const { rows: events } = await query<any>('SELECT * FROM public.events');
  for (const e of events) {
    const { error } = await supabaseAdmin.from('events').upsert({
      id: e.id,
      title: e.title,
      category: e.category,
      day: e.day,
      type: e.type,
      date: e.date,
      time: e.time,
      venue: e.venue,
      coordinators: e.coordinators || [],
      max_participants: e.max_participants,
      registered_count: e.registered_count,
      description: e.description || '',
      rules: e.rules || [],
      price: e.price || 0,
      is_locked: e.is_locked || false,
      is_visible: e.is_visible !== false,
      max_team_size: e.max_team_size,
      max_substitutes: e.max_substitutes,
      whatsapp_link: e.whatsapp_link || '',
    }, { onConflict: 'id' });
    if (!error) eventsSynced++;
  }

  // 3. Sync teams
  const { rows: teams } = await query<any>('SELECT * FROM public.teams');
  for (const t of teams) {
    const { error } = await supabaseAdmin.from('teams').upsert({
      team_code: t.team_code,
      team_name: t.team_name,
      event_id: t.event_id,
      leader_email: t.leader_email,
      leader_phone: t.leader_phone,
      payment_status: t.payment_status || 'pending_members',
      members: t.members || [],
      substitutes: t.substitutes || [],
      created_at: t.created_at || new Date().toISOString(),
    }, { onConflict: 'team_code' });
    if (!error) teamsSynced++;
  }

  // 4. Sync announcements
  const { rows: announcements } = await query<any>('SELECT * FROM public.announcements');
  for (const a of announcements) {
    const { error } = await supabaseAdmin.from('announcements').upsert({
      id: a.id,
      title: a.title,
      content: a.content || a.title,
      date: a.date || 'Recently',
      priority: a.priority || 'medium',
      category: a.category || 'general',
    }, { onConflict: 'id' });
    if (!error) announcementsSynced++;
  }

  await invalidateCache('cache:users:all');
  await invalidateCache('cache:events:all');
  await invalidateCache('cache:teams:all');
  await invalidateCache('cache:announcements:all');

  console.log(`[Cloud Backup] Synced ${usersSynced} users, ${eventsSynced} events, ${teamsSynced} teams, ${announcementsSynced} announcements to Supabase.`);
  return { usersSynced, eventsSynced, teamsSynced, announcementsSynced };
}
