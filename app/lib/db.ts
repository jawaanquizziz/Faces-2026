/**
 * app/lib/db.ts
 *
 * Data Access Layer — Production Architecture
 *
 * PRIMARY  : Docker PostgreSQL (via pg connection pool)
 * CACHE    : Redis (Docker ioredis or Upstash, handled in redis.ts)
 * BACKUP   : Supabase Cloud (batch-only, triggered via admin endpoint / cron)
 *
 * All live application reads/writes use Docker PostgreSQL directly.
 */

import { EventItem, UserSession, Announcement, TeamItem } from './mockDb';
import { query, withTransaction } from './pg';
import { supabaseAdmin, isSupabaseConfigured } from './supabase/admin';
import { getCache, setCache, invalidateCache } from './redis';

// ── Utility ───────────────────────────────────────────────────────────
export function sanitizeInput(input: string): string {
  return input.replace(/[^a-zA-Z0-9_\-@. ]/g, '').trim();
}

// ════════════════════════════════════════════════════════════════════
// CLOUD BACKUP (Supabase) — batch-only, called from admin endpoint / cron
// ════════════════════════════════════════════════════════════════════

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

// ════════════════════════════════════════════════════════════════════
// 1. EVENTS — PostgreSQL primary
// ════════════════════════════════════════════════════════════════════

let columnsEnsured = false;
async function ensureEventsColumns(): Promise<void> {
  if (columnsEnsured) return;
  try {
    await query(`
      ALTER TABLE public.events ADD COLUMN IF NOT EXISTS time_slots JSONB DEFAULT '[]'::jsonb;
      ALTER TABLE public.events ADD COLUMN IF NOT EXISTS club TEXT DEFAULT 'Council';
    `);
    columnsEnsured = true;
  } catch (err: any) {
    console.error('[db] ensureEventsColumns error:', err.message);
  }
}

export async function getEventsFromDb(): Promise<EventItem[]> {
  const cacheKey = 'cache:events:all';
  const cached = await getCache<EventItem[]>(cacheKey);
  if (Array.isArray(cached)) return cached;

  await ensureEventsColumns();

  const { rows } = await query<any>(
    `SELECT e.*,
            COALESCE(pr.solo_count, 0)::int AS live_solo_count,
            COALESCE(tm.team_count, 0)::int AS live_team_count
     FROM public.events e
     LEFT JOIN (
       SELECT unnest(registered_events) AS event_id, COUNT(*)::int AS solo_count
       FROM public.profiles
       GROUP BY unnest(registered_events)
     ) pr ON e.id = pr.event_id
     LEFT JOIN (
       SELECT event_id, COUNT(DISTINCT team_code)::int AS team_count
       FROM (
         SELECT event_id, team_code FROM public.teams WHERE team_code IS NOT NULL AND team_code != ''
         UNION
         SELECT p.key AS event_id, (p.value->>'teamCode') AS team_code
         FROM public.profiles, jsonb_each(registration_details) p
         WHERE p.value->>'teamCode' IS NOT NULL AND p.value->>'teamCode' != ''
       ) combined_teams
       GROUP BY event_id
     ) tm ON e.id = tm.event_id
     ORDER BY e.category ASC, e.day ASC`
  );

  const events: EventItem[] = rows.map((row: any) => {
    const isTeamEvent = row.type === 'team' || row.type === 'duo';
    const liveCount = isTeamEvent
      ? Number(row.live_team_count || 0)
      : Number(row.live_solo_count || 0);

    const storedCount = Number(row.registered_count || 0);
    const registeredCount = Math.max(liveCount, storedCount);

    return {
      id: row.id,
      title: row.title,
      category: row.category,
      day: row.day,
      type: row.type,
      date: row.date,
      time: row.time,
      venue: row.venue,
      coordinators: row.coordinators || [],
      maxParticipants: Number(row.max_participants || 30),
      registeredCount,
      description: row.description,
      rules: row.rules || [],
      price: Number(row.price || 0),
      isLocked: Boolean(row.is_locked),
      isVisible: row.is_visible !== false,
      maxTeamSize: Number(row.max_team_size ?? (row.type === 'duo' ? 2 : row.type === 'team' ? 5 : 1)),
      maxSubstitutes: Number(row.max_substitutes ?? 0),
      whatsappLink: row.whatsapp_link || '',
      club: row.club || 'Council',
      timeSlots: row.time_slots ? (typeof row.time_slots === 'string' ? JSON.parse(row.time_slots) : row.time_slots) : [],
    };
  });

  await setCache(cacheKey, events, 60);
  return events;
}

export async function saveEventToDb(event: EventItem): Promise<void> {
  await ensureEventsColumns();

  const timeSlotsJson = Array.isArray(event.timeSlots)
    ? JSON.stringify(event.timeSlots)
    : (typeof event.timeSlots === 'string' ? event.timeSlots : '[]');

  await query(
    `INSERT INTO public.events
       (id, title, category, day, type, date, time, venue, coordinators,
        max_participants, registered_count, description, rules, price,
        is_locked, is_visible, max_team_size, max_substitutes, whatsapp_link, time_slots, club)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::text[],$10,$11,$12,$13::text[],$14,$15,$16,$17,$18,$19,$20::jsonb,$21)
     ON CONFLICT (id) DO UPDATE SET
       title=$2, category=$3, day=$4, type=$5, date=$6, time=$7, venue=$8,
       coordinators=$9::text[], max_participants=$10, registered_count=$11,
       description=$12, rules=$13::text[], price=$14, is_locked=$15, is_visible=$16,
       max_team_size=$17, max_substitutes=$18, whatsapp_link=$19, time_slots=$20::jsonb, club=$21`,
    [
      event.id, event.title, event.category, event.day, event.type,
      event.date, event.time, event.venue,
      Array.isArray(event.coordinators) ? event.coordinators : [],
      event.maxParticipants, event.registeredCount,
      event.description,
      Array.isArray(event.rules) ? event.rules : [],
      event.price || 0, event.isLocked || false, event.isVisible !== false,
      event.maxTeamSize !== undefined ? Number(event.maxTeamSize) : (event.type === 'duo' ? 2 : event.type === 'team' ? 5 : 1),
      event.maxSubstitutes !== undefined ? Number(event.maxSubstitutes) : 0,
      event.whatsappLink || '',
      timeSlotsJson,
      event.club || 'Council',
    ]
  );
  await invalidateCache('cache:events:all');
}

export async function deleteEventFromDb(id: string): Promise<void> {
  await withTransaction(async (client) => {
    await client.query('DELETE FROM public.event_registrations WHERE event_id=$1', [id]);
    await client.query('DELETE FROM public.teams WHERE event_id=$1', [id]);
    await client.query('DELETE FROM public.events WHERE id=$1', [id]);
  });
  await invalidateCache('cache:events:all');
  await invalidateCache('cache:users:all');
  await invalidateCache('cache:teams:all');
}

// ════════════════════════════════════════════════════════════════════
// 2. USERS / PROFILES — PostgreSQL primary
// ════════════════════════════════════════════════════════════════════

function mapRowToUserSession(row: any): UserSession {
  const regDetails = row.registration_details || {};
  return {
    fullName: row.full_name,
    rollNo: row.roll_no,
    branch: row.branch,
    email: row.email,
    role: row.role || 'student',
    phoneNo: row.phone_no || '',
    password: row.password_hash || '',
    plainPassword: regDetails.plainPassword || '',
    registeredEvents: row.registered_events || [],
    registrationDetails: regDetails,
    lastLoginAt: row.last_login_at || undefined,
  };
}

export async function getUsersFromDb(): Promise<UserSession[]> {
  const cacheKey = 'cache:users:all';
  const cached = await getCache<UserSession[]>(cacheKey);
  if (Array.isArray(cached)) return cached;

  const { rows } = await query<any>('SELECT * FROM public.profiles ORDER BY created_at ASC');
  const users = rows.map(mapRowToUserSession);

  if (users.length > 0) {
    await setCache(cacheKey, users, 180);
  }
  return users;
}

export async function getUserProfileFromDb(rollNo: string): Promise<UserSession | undefined> {
  const { rows } = await query<any>(
    'SELECT * FROM public.profiles WHERE UPPER(roll_no)=$1 LIMIT 1',
    [rollNo.trim().toUpperCase()]
  );
  return rows.length > 0 ? mapRowToUserSession(rows[0]) : undefined;
}

export async function getUserByEmailFromDb(email: string): Promise<UserSession | undefined> {
  const { rows } = await query<any>(
    'SELECT * FROM public.profiles WHERE LOWER(email)=$1 LIMIT 1',
    [email.trim().toLowerCase()]
  );
  return rows.length > 0 ? mapRowToUserSession(rows[0]) : undefined;
}

export async function getUserByEmailOrRollNo(email: string, rollNo?: string): Promise<UserSession | undefined> {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanRoll = (rollNo || '').trim().toUpperCase();

  if (cleanEmail) {
    const user = await getUserByEmailFromDb(cleanEmail);
    if (user) return user;
  }
  if (cleanRoll) {
    const user = await getUserProfileFromDb(cleanRoll);
    if (user) return user;
  }
  return undefined;
}

export async function saveUserToDb(user: UserSession): Promise<void> {
  const registrationDetails = {
    ...(user.registrationDetails || {}),
    plainPassword: user.plainPassword || '',
  };

  await query(
    `INSERT INTO public.profiles
       (full_name, roll_no, branch, email, role, phone_no, password_hash,
        registered_events, registration_details, last_login_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8::text[],$9::jsonb,$10)
     ON CONFLICT (email) DO UPDATE SET
       full_name=$1, roll_no=$2, branch=$3, role=$5, phone_no=$6,
       password_hash=$7, registered_events=$8::text[], registration_details=$9::jsonb,
       last_login_at=$10`,
    [
      user.fullName, user.rollNo, user.branch, user.email,
      user.role || 'student', user.phoneNo || '',
      user.password || '',
      Array.isArray(user.registeredEvents) ? user.registeredEvents : [],
      JSON.stringify(registrationDetails),
      user.lastLoginAt || new Date().toISOString(),
    ]
  );
  await invalidateCache('cache:users:all');
}

export async function deleteUserFromDb(email: string, rollNo?: string): Promise<void> {
  const emailLower = (email || '').trim().toLowerCase();
  const rollUpper  = (rollNo || '').trim().toUpperCase();

  // 1. Fetch user to know their registered events before deletion
  let targetEmail = emailLower;
  let targetRoll = rollUpper;
  if (targetEmail || targetRoll) {
    const targetUser = await getUserByEmailOrRollNo(targetEmail, targetRoll);
    if (targetUser) {
      targetEmail = targetUser.email.toLowerCase();
      targetRoll = targetUser.rollNo.toUpperCase();
    }
  }

  await withTransaction(async (client) => {
    // A. Delete user profile & login audit records
    if (targetEmail) {
      await client.query('DELETE FROM public.profiles WHERE LOWER(email)=$1', [targetEmail]);
      await client.query('DELETE FROM public.login_registrations WHERE LOWER(email)=$1', [targetEmail]);
      await client.query('DELETE FROM public.event_registrations WHERE LOWER(user_email)=$1', [targetEmail]);
      // Remove teams led by user
      await client.query('DELETE FROM public.teams WHERE LOWER(leader_email)=$1', [targetEmail]);
    }
    if (targetRoll) {
      await client.query('DELETE FROM public.profiles WHERE UPPER(roll_no)=$1', [targetRoll]);
      await client.query('DELETE FROM public.login_registrations WHERE UPPER(roll_no)=$1', [targetRoll]);
    }

    // B. Clean up teammate/substitute entries in all teams where this user is listed
    if (targetRoll) {
      const { rows: teams } = await client.query('SELECT * FROM public.teams');
      for (const t of teams) {
        let members: any[] = t.members || [];
        let substitutes: any[] = t.substitutes || [];

        const origMemCount = members.length;
        const origSubCount = substitutes.length;

        members = members.filter((m: any) => (m.rollNo || '').trim().toUpperCase() !== targetRoll);
        substitutes = substitutes.filter((s: any) => (s.rollNo || '').trim().toUpperCase() !== targetRoll);

        if (members.length !== origMemCount || substitutes.length !== origSubCount) {
          if (members.length === 0) {
            await client.query('DELETE FROM public.teams WHERE team_code=$1', [t.team_code]);
          } else {
            await client.query(
              'UPDATE public.teams SET members=$1::jsonb, substitutes=$2::jsonb WHERE team_code=$3',
              [JSON.stringify(members), JSON.stringify(substitutes), t.team_code]
            );
          }
        }
      }
    }

    // C. Recalculate event registered_count for all events
    const { rows: events } = await client.query('SELECT id FROM public.events');
    for (const ev of events) {
      const { rows: countRows } = await client.query(
        'SELECT COUNT(*)::int as count FROM public.event_registrations WHERE event_id=$1',
        [ev.id]
      );
      const actualCount = countRows[0]?.count || 0;
      await client.query('UPDATE public.events SET registered_count=$1 WHERE id=$2', [actualCount, ev.id]);
    }
  });

  await Promise.all([
    invalidateCache('cache:users:all'),
    invalidateCache('cache:events:all'),
    invalidateCache('cache:teams:all'),
  ]);
}

export async function saveToLoginRegistrations(
  user: UserSession,
  actionType: 'registration' | 'login' = 'registration',
  plainPassword?: string
): Promise<void> {
  const passwordToSave = plainPassword || user.plainPassword || user.password || user.rollNo;
  try {
    await query(
      `INSERT INTO public.login_registrations
         (full_name, roll_no, branch, email, password, phone_no, action_type, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        user.fullName, user.rollNo, user.branch, user.email,
        passwordToSave, user.phoneNo || '', actionType,
        new Date().toISOString(),
      ]
    );
  } catch (err: any) {
    console.error('[db] saveToLoginRegistrations error:', err.message);
  }
}

// ════════════════════════════════════════════════════════════════════
// 3. TEAMS — PostgreSQL primary
// ════════════════════════════════════════════════════════════════════

function mapRowToTeam(row: any): TeamItem {
  return {
    teamCode: row.team_code,
    teamName: row.team_name,
    eventId: row.event_id,
    leaderEmail: row.leader_email,
    leaderPhone: row.leader_phone || '',
    paymentStatus: row.payment_status,
    members: row.members || [],
    substitutes: row.substitutes || [],
    createdAt: row.created_at,
  };
}

export async function getTeamsFromDb(): Promise<TeamItem[]> {
  const cacheKey = 'cache:teams:all';
  const cached = await getCache<TeamItem[]>(cacheKey);
  if (Array.isArray(cached)) return cached;

  const { rows } = await query<any>('SELECT * FROM public.teams ORDER BY created_at ASC');
  const teams = rows.map(mapRowToTeam);
  await setCache(cacheKey, teams, 180);
  return teams;
}

export async function saveTeamToDb(team: TeamItem): Promise<void> {
  await query(
    `INSERT INTO public.teams
       (team_code, team_name, event_id, leader_email, leader_phone,
        payment_status, members, substitutes, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9)
     ON CONFLICT (team_code) DO UPDATE SET
       team_name=$2, event_id=$3, leader_email=$4, leader_phone=$5,
       payment_status=$6, members=$7::jsonb, substitutes=$8::jsonb`,
    [
      team.teamCode, team.teamName, team.eventId, team.leaderEmail,
      team.leaderPhone || '', team.paymentStatus || 'pending_members',
      JSON.stringify(team.members || []),
      JSON.stringify(team.substitutes || []),
      team.createdAt || new Date().toISOString(),
    ]
  );
  await invalidateCache('cache:teams:all');
  await invalidateCache('cache:events:all');
}

export async function deleteTeamFromDb(teamCode: string): Promise<void> {
  await query('DELETE FROM public.teams WHERE team_code=$1', [teamCode.trim()]);
  await invalidateCache('cache:teams:all');
  await invalidateCache('cache:events:all');
}

export async function addPlayerToTeamInDb(
  teamCode: string,
  player: { name: string; rollNo: string; email?: string },
  isSubstitute = false
): Promise<TeamItem> {
  const teams = await getTeamsFromDb();
  const team = teams.find(t => t.teamCode === teamCode);
  if (!team) throw new Error(`Team with code "${teamCode}" not found.`);

  if (isSubstitute) {
    if (!team.substitutes) team.substitutes = [];
    if (!team.substitutes.some(s => s.rollNo.toUpperCase() === player.rollNo.toUpperCase())) {
      team.substitutes.push(player);
    }
  } else {
    if (!team.members.some(m => m.rollNo.toUpperCase() === player.rollNo.toUpperCase())) {
      team.members.push(player);
    }
  }
  await saveTeamToDb(team);
  return team;
}

export async function removePlayerFromTeamInDb(
  teamCode: string,
  rollNo: string
): Promise<TeamItem> {
  const teams = await getTeamsFromDb();
  const team = teams.find(t => t.teamCode === teamCode);
  if (!team) throw new Error(`Team with code "${teamCode}" not found.`);

  const cleanRoll = rollNo.trim().toUpperCase();
  team.members = team.members.filter(m => m.rollNo.trim().toUpperCase() !== cleanRoll);
  if (team.substitutes) {
    team.substitutes = team.substitutes.filter(s => s.rollNo.trim().toUpperCase() !== cleanRoll);
  }
  await saveTeamToDb(team);
  return team;
}

// ════════════════════════════════════════════════════════════════════
// 4. ANNOUNCEMENTS — PostgreSQL primary
// ════════════════════════════════════════════════════════════════════

function mapRowToAnnouncement(row: any): Announcement {
  return {
    id: row.id,
    title: row.title,
    time: row.date || 'Recently',
    type: row.priority === 'high' ? 'urgent' : row.priority === 'medium' ? 'highlight' : 'info',
  };
}

export async function getAnnouncementsFromDb(): Promise<Announcement[]> {
  const cacheKey = 'cache:announcements:all';
  const cached = await getCache<Announcement[]>(cacheKey);
  if (Array.isArray(cached)) return cached;

  const { rows } = await query<any>(
    'SELECT * FROM public.announcements ORDER BY created_at DESC'
  );
  const announcements = rows.map(mapRowToAnnouncement);
  await setCache(cacheKey, announcements, 300);
  return announcements;
}

export async function saveAnnouncementToDb(announcement: Announcement): Promise<void> {
  await query(
    `INSERT INTO public.announcements (id, title, content, date, priority, category)
     VALUES ($1,$2,$3,$4,$5,$6)
     ON CONFLICT (id) DO UPDATE SET
       title=$2, content=$3, date=$4, priority=$5, category=$6`,
    [
      announcement.id,
      announcement.title,
      announcement.title,
      announcement.time || 'Just now',
      announcement.type === 'urgent' ? 'high' : announcement.type === 'highlight' ? 'medium' : 'low',
      announcement.type || 'general',
    ]
  );
  await invalidateCache('cache:announcements:all');
}

export async function deleteAnnouncementFromDb(id: string): Promise<void> {
  await query('DELETE FROM public.announcements WHERE id=$1', [id]);
  await invalidateCache('cache:announcements:all');
}

// ════════════════════════════════════════════════════════════════════
// 5. SETTINGS — PostgreSQL settings table
// ════════════════════════════════════════════════════════════════════

async function getSetting(key: string): Promise<string | null> {
  const { rows } = await query<any>(
    'SELECT value FROM public.settings WHERE key=$1 LIMIT 1',
    [key]
  );
  return rows.length > 0 ? rows[0].value : null;
}

async function upsertSetting(key: string, value: string): Promise<void> {
  await query(
    `INSERT INTO public.settings (key, value, updated_at) VALUES ($1,$2,$3)
     ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=$3`,
    [key, value, new Date().toISOString()]
  );
}

export async function getOfflineDeskPasswordFromDb(): Promise<string> {
  const cacheKey = 'cache:settings:offline_password';
  const cached = await getCache<string>(cacheKey);
  if (cached && typeof cached === 'string') return cached;

  const value = await getSetting('offline_password');
  const password = value || process.env.OFFLINE_DESK_PASSWORD || 'OFFLINE2026';
  await setCache(cacheKey, password);
  return password;
}

export async function setOfflineDeskPasswordInDb(newPassword: string): Promise<void> {
  await upsertSetting('offline_password', newPassword);
  await setCache('cache:settings:offline_password', newPassword);
}

export async function getPaymentSettingsFromDb(): Promise<{
  enableOnlinePayment: boolean;
  preRegistrationOnly: boolean;
  razorpayKeyId: string;
  razorpayKeySecret: string;
}> {
  const cacheKey = 'cache:settings:payment_settings';
  const cached = await getCache<any>(cacheKey);
  if (cached) return cached;

  const { rows } = await query<any>('SELECT key, value FROM public.settings');
  const settingsMap = Object.fromEntries(rows.map((r: any) => [r.key, r.value]));

  const settings = {
    enableOnlinePayment: settingsMap['enable_online_payment'] === 'true',
    preRegistrationOnly: settingsMap['pre_registration_only'] === 'true',
    razorpayKeyId: settingsMap['razorpay_key_id'] || process.env.RAZORPAY_KEY_ID || '',
    razorpayKeySecret: settingsMap['razorpay_key_secret'] || process.env.RAZORPAY_KEY_SECRET || '',
  };

  await setCache(cacheKey, settings);
  return settings;
}

export async function savePaymentSettingsToDb(newSettings: {
  enableOnlinePayment: boolean;
  preRegistrationOnly?: boolean;
  razorpayKeyId?: string;
  razorpayKeySecret?: string;
}): Promise<void> {
  await upsertSetting('enable_online_payment', String(newSettings.enableOnlinePayment));
  if (newSettings.preRegistrationOnly !== undefined) {
    await upsertSetting('pre_registration_only', String(newSettings.preRegistrationOnly));
  }
  if (newSettings.razorpayKeyId !== undefined) {
    await upsertSetting('razorpay_key_id', newSettings.razorpayKeyId);
  }
  if (newSettings.razorpayKeySecret !== undefined) {
    await upsertSetting('razorpay_key_secret', newSettings.razorpayKeySecret);
  }
  await invalidateCache('cache:settings:payment_settings');
}

export async function getSmtpSettingsFromDb(): Promise<{
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  emailFrom: string;
}> {
  const rawHost = (await getSetting('smtp_host') || '').trim();
  const rawPort = (await getSetting('smtp_port') || '').trim();
  const rawUser = (await getSetting('smtp_user') || '').trim();
  const rawPass = (await getSetting('smtp_pass') || '').trim();
  const rawFrom = (await getSetting('email_from') || '').trim();

  const smtpHost = rawHost || (process.env.SMTP_HOST || '').trim();
  const smtpPort = Number(rawPort || process.env.SMTP_PORT || 587);
  const smtpUser = rawUser || (process.env.SMTP_USER || '').trim();
  const smtpPass = rawPass || (process.env.SMTP_PASS || '').trim();

  const defaultFrom = smtpUser ? `FACES 2026 INVICTUS <${smtpUser}>` : 'FACES 2026 INVICTUS <register@facesinvictus.online>';
  const configuredFrom = rawFrom || (process.env.EMAIL_FROM || '').trim();

  return {
    smtpHost,
    smtpPort,
    smtpUser,
    smtpPass,
    emailFrom: configuredFrom || defaultFrom,
  };
}

export async function saveSmtpSettingsToDb(newSettings: {
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  emailFrom?: string;
}): Promise<void> {
  if (newSettings.smtpHost !== undefined) await upsertSetting('smtp_host', newSettings.smtpHost);
  if (newSettings.smtpPort !== undefined) await upsertSetting('smtp_port', String(newSettings.smtpPort));
  if (newSettings.smtpUser !== undefined) await upsertSetting('smtp_user', newSettings.smtpUser);
  if (newSettings.smtpPass !== undefined) await upsertSetting('smtp_pass', newSettings.smtpPass);
  if (newSettings.emailFrom !== undefined) await upsertSetting('email_from', newSettings.emailFrom);
}

// ════════════════════════════════════════════════════════════════════
// 6. AUDIT LOGS — PostgreSQL primary
// ════════════════════════════════════════════════════════════════════

export interface AuditLogItem {
  id: string;
  action: string;
  category?: string;
  actor: string;
  details: string;
  timestamp: string;
  ip?: string;
}

export type AuditLogEntry = AuditLogItem;

export async function getAuditLogsFromDb(): Promise<AuditLogItem[]> {
  const { rows } = await query<any>(
    'SELECT * FROM public.audit_logs ORDER BY created_at DESC LIMIT 500'
  );
  return rows.map((r: any) => ({
    id: r.id,
    action: r.action,
    category: r.category || 'system',
    actor: r.actor,
    details: r.details || '',
    timestamp: r.created_at,
    ip: r.ip || undefined,
  }));
}

export async function logAuditActivity(params: {
  action: string;
  category?: string;
  actor: string;
  details: string;
  ip?: string;
}): Promise<void> {
  const id = `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  try {
    await query(
      `INSERT INTO public.audit_logs (id, action, category, actor, details, ip)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        id, params.action, params.category || 'system',
        params.actor, params.details, params.ip || null,
      ]
    );
  } catch (err: any) {
    console.error('[db] logAuditActivity error:', err.message);
  }
}

// ════════════════════════════════════════════════════════════════════
// 7. PAYMENT STATUS SYNC
// ════════════════════════════════════════════════════════════════════

export async function updateEventPaymentInSupabase(params: {
  eventId: string;
  rollNo: string;
  razorpayPaymentId: string;
  status?: string;
}): Promise<void> {
  const { eventId, rollNo, razorpayPaymentId, status = 'paid' } = params;

  // Update primary PostgreSQL
  await query(
    `UPDATE public.event_registrations
     SET status=$1
     WHERE event_id=$2 AND UPPER(roll_no)=$3`,
    [status, eventId, rollNo.toUpperCase()]
  );
}

// ════════════════════════════════════════════════════════════════════
// Legacy compatibility exports
// ════════════════════════════════════════════════════════════════════

/** @deprecated — PostgreSQL is primary. */
export async function syncLocalDbToSupabase(): Promise<void> {}

/** @deprecated — No longer used. */
export function shouldRealtimeSyncToCloud(): boolean {
  return false;
}

export interface DbData {
  events: EventItem[];
  users: UserSession[];
  announcements?: Announcement[];
  teams?: TeamItem[];
  settings?: Record<string, any>;
}