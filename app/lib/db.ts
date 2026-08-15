import fs from 'fs';
import path from 'path';
import { EventItem, UserSession, Announcement, TeamItem } from './mockDb';
import { supabaseAdmin, isSupabaseConfigured } from './supabase/admin';
import { getCache, setCache, invalidateCache } from './redis';

// Utility to sanitize inputs and prevent injection attacks
export function sanitizeInput(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '').trim();
}

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

export interface DbData {
  events: EventItem[];
  users: UserSession[];
  announcements?: Announcement[];
  teams?: TeamItem[];
  settings?: {
    offlinePassword?: string;
    enableOnlinePayment?: boolean;
    preRegistrationOnly?: boolean;
    razorpayKeyId?: string;
    razorpayKeySecret?: string;
  };
}

function initDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({
      events: [],
      users: [],
      announcements: [],
      teams: [],
      settings: {}
    }, null, 2));
  }
}

export function readDb(): DbData {
  initDb();
  try {
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(data);
    return {
      events: parsed.events || [],
      users: parsed.users || [],
      announcements: parsed.announcements || [],
      teams: parsed.teams || [],
      settings: parsed.settings || {}
    };
  } catch (err) {
    console.error('Error reading local file db:', err);
    return { events: [], users: [], announcements: [], teams: [], settings: {} };
  }
}

export function writeDb(data: DbData) {
  initDb();
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing to local file db:', err);
  }
}

/**
 * Check if real-time per-request cloud sync is enabled.
 * If SUPABASE_SYNC_MODE=batch (ideal for Supabase free-tier), per-request API calls are skipped
 * and backups are processed in scheduled off-peak batch syncs.
 */
export function shouldRealtimeSyncToCloud(): boolean {
  if (!isSupabaseConfigured) return false;
  const mode = (process.env.SUPABASE_SYNC_MODE || 'realtime').toLowerCase();
  return mode !== 'batch';
}

/**
 * Performs a full batch synchronization of local db.json data into Supabase Cloud.
 * Designed for scheduled non-peak backups and manual admin-triggered syncs.
 */
export async function forceSyncLocalDbToSupabase(): Promise<{
  usersSynced: number;
  eventsSynced: number;
  teamsSynced: number;
  announcementsSynced: number;
}> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase cloud credentials (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) are not configured.');
  }

  const db = readDb();
  let usersSynced = 0;
  let eventsSynced = 0;
  let teamsSynced = 0;
  let announcementsSynced = 0;

  // 1. Sync Users to `profiles`
  for (const u of db.users || []) {
    const userPayload: any = {
      full_name: u.fullName,
      roll_no: u.rollNo,
      branch: u.branch,
      email: u.email,
      phone_no: u.phoneNo || '',
      password_hash: u.password || u.rollNo,
      registered_events: u.registeredEvents || [],
      registration_details: {
        ...(u.registrationDetails || {}),
        plainPassword: u.plainPassword || (u.registrationDetails as any)?.plainPassword || ''
      },
      last_login_at: u.lastLoginAt || new Date().toISOString()
    };

    let { error: profileError } = await supabaseAdmin.from('profiles').upsert(userPayload, { onConflict: 'email' });
    if (profileError && profileError.message?.includes('last_login_at')) {
      delete userPayload.last_login_at;
      await supabaseAdmin.from('profiles').upsert(userPayload, { onConflict: 'email' });
    }
    usersSynced++;
  }

  // 2. Sync Events to `events`
  for (const e of db.events || []) {
    await supabaseAdmin.from('events').upsert({
      id: e.id,
      title: e.title,
      category: e.category,
      day: e.day,
      type: e.type,
      date: e.date,
      time: e.time,
      venue: e.venue,
      coordinators: e.coordinators || [],
      max_participants: e.maxParticipants,
      registered_count: e.registeredCount,
      description: e.description || '',
      rules: e.rules || [],
      price: e.price || 0,
      is_locked: e.isLocked || false,
      max_team_size: e.maxTeamSize !== undefined ? Number(e.maxTeamSize) : (e.type === 'duo' ? 2 : e.type === 'team' ? 5 : 1),
      max_substitutes: e.maxSubstitutes !== undefined ? Number(e.maxSubstitutes) : 0
    }, { onConflict: 'id' });
    eventsSynced++;
  }

  // 3. Sync Teams to `teams`
  for (const t of db.teams || []) {
    await supabaseAdmin.from('teams').upsert({
      team_code: t.teamCode,
      team_name: t.teamName,
      event_id: t.eventId,
      leader_email: t.leaderEmail,
      leader_phone: t.leaderPhone,
      payment_status: t.paymentStatus || 'pending_members',
      members: t.members || [],
      substitutes: t.substitutes || [],
      created_at: t.createdAt || new Date().toISOString()
    }, { onConflict: 'team_code' });
    teamsSynced++;
  }

  // 4. Sync Announcements to `announcements`
  for (const a of db.announcements || []) {
    await supabaseAdmin.from('announcements').upsert({
      id: a.id,
      title: a.title,
      content: a.title,
      date: a.time || 'Recently',
      priority: a.type === 'urgent' ? 'high' : (a.type === 'highlight' ? 'medium' : 'low'),
      category: a.type || 'general'
    }, { onConflict: 'id' });
    announcementsSynced++;
  }

  await invalidateCache('cache:users:all');
  await invalidateCache('cache:events:all');
  await invalidateCache('cache:teams:all');
  await invalidateCache('cache:announcements:all');

  console.log(`[Cloud Backup] Successfully synced ${usersSynced} users, ${eventsSynced} events, ${teamsSynced} teams to Supabase Cloud.`);

  return { usersSynced, eventsSynced, teamsSynced, announcementsSynced };
}

let isSynced = false;
export async function syncLocalDbToSupabase(): Promise<void> {
  if (!isSupabaseConfigured || isSynced) return;
  isSynced = true;
  try {
    await forceSyncLocalDbToSupabase();
  } catch (err) {
    console.error('Failed syncing local db to Supabase:', err);
  }
}

// ==========================================================
// SUPABASE & REDIS HYBRID DB DATA ACCESS LAYER
// ==========================================================


// ----------------------------------------------------------
// 1. EVENTS
// ----------------------------------------------------------
export async function getEventsFromDb(): Promise<EventItem[]> {
  const cacheKey = 'cache:events:all';
  const cachedEvents = await getCache<EventItem[]>(cacheKey);
  if (Array.isArray(cachedEvents)) {
    return cachedEvents;
  }

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin
        .from('events')
        .select('*')
        .order('category', { ascending: true })
        .order('day', { ascending: true });

      if (!error && data) {
        const events: EventItem[] = data.map((row: any) => ({
          id: row.id,
          title: row.title,
          category: row.category,
          day: row.day,
          type: row.type,
          date: row.date,
          time: row.time,
          venue: row.venue,
          coordinators: row.coordinators || [],
          maxParticipants: row.max_participants,
          registeredCount: row.registered_count,
          description: row.description,
          rules: row.rules || [],
          price: Number(row.price || 0),
          isLocked: row.is_locked || false,
          isVisible: row.is_visible !== false,
          maxTeamSize: row.max_team_size !== undefined ? Number(row.max_team_size) : (row.type === 'duo' ? 2 : row.type === 'team' ? 5 : 1),
          maxSubstitutes: row.max_substitutes !== undefined ? Number(row.max_substitutes) : 0,
          whatsappLink: row.whatsapp_link || ''
        }));

        await setCache(cacheKey, events, 300); // 5 minutes TTL
        return events;
      }
    } catch (err) {
      console.warn('Supabase events query failed, using local DB:', err);
    }
  }

  return readDb().events;
}

export async function saveEventToDb(event: EventItem): Promise<void> {
  const db = readDb();
  const idx = db.events.findIndex(e => e.id === event.id);
  if (idx >= 0) {
    db.events[idx] = event;
  } else {
    db.events.push(event);
  }
  writeDb(db);

  if (isSupabaseConfigured) {
    try {
      const eventPayload: any = {
        id: event.id,
        title: event.title,
        category: event.category,
        day: event.day,
        type: event.type,
        date: event.date,
        time: event.time,
        venue: event.venue,
        coordinators: event.coordinators,
        max_participants: event.maxParticipants,
        registered_count: event.registeredCount,
        description: event.description,
        rules: event.rules,
        price: event.price,
        is_locked: event.isLocked,
        is_visible: event.isVisible !== false,
        max_team_size: event.maxTeamSize !== undefined ? Number(event.maxTeamSize) : (event.type === 'duo' ? 2 : event.type === 'team' ? 5 : 1),
        max_substitutes: event.maxSubstitutes !== undefined ? Number(event.maxSubstitutes) : 0,
        whatsapp_link: event.whatsappLink || ''
      };

      let { error } = await supabaseAdmin.from('events').upsert(eventPayload, { onConflict: 'id' });

      if (error && (
        error.message?.includes('is_locked') || 
        error.message?.includes('is_visible') ||
        error.message?.includes('max_team_size') || 
        error.message?.includes('max_substitutes') ||
        error.message?.includes('column')
      )) {
        delete eventPayload.is_locked;
        delete eventPayload.is_visible;
        delete eventPayload.max_team_size;
        delete eventPayload.max_substitutes;
        const fallback = await supabaseAdmin.from('events').upsert(eventPayload, { onConflict: 'id' });
        error = fallback.error;
      }

    } catch (err) {
      console.error('Failed to sync event to Supabase:', err);
    }
  }

  await invalidateCache('cache:events:all');
}

export async function deleteEventFromDb(id: string): Promise<void> {
  const db = readDb();
  db.events = (db.events || []).filter(e => e.id !== id);
  db.teams = (db.teams || []).filter(t => t.eventId !== id);
  db.users = (db.users || []).map(user => {
    const updatedDetails = { ...(user.registrationDetails || {}) };
    delete updatedDetails[id];
    return {
      ...user,
      registeredEvents: (user.registeredEvents || []).filter(eId => eId !== id),
      registrationDetails: updatedDetails
    };
  });
  writeDb(db);

  if (isSupabaseConfigured) {
    try {
      // 1. Delete from events table
      await supabaseAdmin.from('events').delete().eq('id', id);
      
      // 2. Delete from event_registrations table
      await supabaseAdmin.from('event_registrations').delete().eq('event_id', id);
      
      // 3. Delete from teams table
      await supabaseAdmin.from('teams').delete().eq('event_id', id);

      // 4. Update profiles in Supabase to remove the event from user profile
      const { data: profiles } = await supabaseAdmin.from('profiles').select('*');
      if (profiles && profiles.length > 0) {
        for (const p of profiles) {
          const registeredEvents: string[] = p.registered_events || [];
          const registrationDetails: Record<string, any> = p.registration_details || {};
          if (registeredEvents.includes(id) || registrationDetails[id]) {
            const newEvents = registeredEvents.filter(eId => eId !== id);
            const newDetails = { ...registrationDetails };
            delete newDetails[id];
            await supabaseAdmin.from('profiles').update({
              registered_events: newEvents,
              registration_details: newDetails
            }).eq('email', p.email);
          }
        }
      }
    } catch (err) {
      console.error('Failed to delete event and related records from Supabase:', err);
    }
  }

  await invalidateCache('cache:events:all');
  await invalidateCache('cache:users:all');
  await invalidateCache('cache:teams:all');
}

// ----------------------------------------------------------
// 2. USERS / PROFILES
// ----------------------------------------------------------
export async function getUsersFromDb(): Promise<UserSession[]> {
  const cacheKey = 'cache:users:all';
  const cachedUsers = await getCache<UserSession[]>(cacheKey);
  if (cachedUsers) {
    return cachedUsers;
  }

  const localUsers = readDb().users || [];
  const userMap = new Map<string, UserSession>();

  const addOrMergeUser = (u: UserSession) => {
    if (!u.email) return;
    const emailLower = u.email.toLowerCase();
    const existing = userMap.get(emailLower);
    if (!existing) {
      userMap.set(emailLower, {
        fullName: u.fullName || 'Student',
        rollNo: u.rollNo || '',
        branch: u.branch || '',
        email: u.email,
        role: u.role || 'student',
        phoneNo: u.phoneNo || '',
        password: u.password || '',
        plainPassword: u.plainPassword || (u.registrationDetails as any)?.plainPassword || '',
        registeredEvents: [...(u.registeredEvents || [])],
        registrationDetails: { ...(u.registrationDetails || {}) },
        lastLoginAt: u.lastLoginAt || undefined
      });
    } else {
      if (u.fullName && (!existing.fullName || existing.fullName === 'Student')) existing.fullName = u.fullName;
      if (u.rollNo && (!existing.rollNo || existing.rollNo === 'N/A')) existing.rollNo = u.rollNo;
      if (u.branch && (!existing.branch || existing.branch === 'N/A')) existing.branch = u.branch;
      if (u.role && (!existing.role || existing.role === 'student')) existing.role = u.role;
      if (u.phoneNo && !existing.phoneNo) existing.phoneNo = u.phoneNo;
      if (u.password && !existing.password) existing.password = u.password;
      if (u.plainPassword) {
        existing.plainPassword = u.plainPassword;
      } else if (!existing.plainPassword && (u.registrationDetails as any)?.plainPassword) {
        existing.plainPassword = (u.registrationDetails as any).plainPassword;
      }
      if (u.registeredEvents && u.registeredEvents.length > 0) {
        const mergedSet = new Set([...(existing.registeredEvents || []), ...u.registeredEvents]);
        existing.registeredEvents = Array.from(mergedSet);
      }
      if (u.registrationDetails) {
        existing.registrationDetails = {
          ...(existing.registrationDetails || {}),
          ...u.registrationDetails
        };
      }
    }
  };

  // Populate map with local users first
  localUsers.forEach(addOrMergeUser);

  if (isSupabaseConfigured) {
    try {
      // Fetch profiles, login_registrations, and event_registrations in parallel
      const [profilesResult, loginRegsResult, eventRegsResult] = await Promise.all([
        supabaseAdmin.from('profiles').select('*'),
        supabaseAdmin.from('login_registrations').select('*'),
        supabaseAdmin.from('event_registrations').select('*')
      ]);

      const profilesData = profilesResult.data;
      const loginRegsData = loginRegsResult.data;
      const eventRegsData = eventRegsResult.data;

      if (profilesData && Array.isArray(profilesData)) {
        profilesData.forEach((row: any) => {
          const regDetails = row.registration_details || {};
          const derivedPlainPassword = regDetails.plainPassword || '';
          addOrMergeUser({
            fullName: row.full_name,
            rollNo: row.roll_no,
            branch: row.branch,
            email: row.email,
            role: row.role || 'student',
            phoneNo: row.phone_no,
            password: row.password_hash,
            plainPassword: derivedPlainPassword,
            registeredEvents: row.registered_events || [],
            registrationDetails: regDetails,
            lastLoginAt: row.last_login_at || undefined
          });
        });
      }

      if (loginRegsData && Array.isArray(loginRegsData)) {
        loginRegsData.forEach((row: any) => {
          const isHashed = row.password && (row.password.startsWith('$2') || row.password.includes(':'));
          addOrMergeUser({
            fullName: row.full_name,
            rollNo: row.roll_no,
            branch: row.branch,
            email: row.email,
            phoneNo: row.phone_no,
            password: isHashed ? row.password : '',
            plainPassword: !isHashed ? row.password : '',
            registeredEvents: [],
            registrationDetails: {}
          });
        });
      }

      if (eventRegsData && Array.isArray(eventRegsData)) {
        eventRegsData.forEach((row: any) => {
          if (!row.user_email || !row.event_id) return;
          const emailLower = row.user_email.toLowerCase();
          let user = userMap.get(emailLower);
          if (!user) {
            user = {
              fullName: row.user_email.split('@')[0],
              rollNo: row.roll_no || 'N/A',
              branch: 'N/A',
              email: row.user_email,
              phoneNo: row.phone_no || '',
              password: '',
              registeredEvents: [],
              registrationDetails: {}
            };
            userMap.set(emailLower, user);
          }
          if (!user.registeredEvents.includes(row.event_id)) {
            user.registeredEvents.push(row.event_id);
          }
          if (!user.registrationDetails) {
            user.registrationDetails = {};
          }
          if (!user.registrationDetails[row.event_id]) {
            user.registrationDetails[row.event_id] = {
              phoneNo: row.phone_no || user.phoneNo || '',
              teamName: row.team_name || undefined,
              status: row.status || 'confirmed',
              teammates: row.teammates || []
            };
          }
        });
      }

      if ((!profilesData || profilesData.length === 0) && localUsers.length > 0) {
        await syncLocalDbToSupabase();
      }
    } catch (err) {
      console.warn('Supabase fetch users failed, using merged local DB:', err);
    }
  }

  const finalUsers = Array.from(userMap.values());
  if (finalUsers.length > 0) {
    await setCache(cacheKey, finalUsers, 180);
  }
  return finalUsers;
}

// Fetch a single user profile by roll number
export async function getUserProfileFromDb(rollNo: string): Promise<UserSession | undefined> {
  const rollUpper = rollNo.trim().toUpperCase();
  
  // Try to use the cached all users first if available
  const cacheKeyAll = 'cache:users:all';
  const cachedUsers = await getCache<UserSession[]>(cacheKeyAll);
  if (cachedUsers && Array.isArray(cachedUsers)) {
    return cachedUsers.find(u => u.rollNo?.toUpperCase() === rollUpper);
  }

  // Try to use individual cache
  const cacheKeyIndividual = `cache:user:roll:${rollUpper}`;
  const cachedUser = await getCache<UserSession>(cacheKeyIndividual);
  if (cachedUser) {
    return cachedUser;
  }

  if (isSupabaseConfigured) {
    try {
      // Query single profile
      const { data: profileRow } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('roll_no', rollUpper)
        .maybeSingle();

      if (profileRow) {
        const regDetails = profileRow.registration_details || {};
        const emailLower = profileRow.email.toLowerCase();

        // Query login registrations, and event registrations for this user email in parallel
        const [loginRegsResult, eventRegsResult] = await Promise.all([
          supabaseAdmin.from('login_registrations').select('*').eq('email', emailLower),
          supabaseAdmin.from('event_registrations').select('*').eq('user_email', emailLower)
        ]);

        const loginRegsData = loginRegsResult.data || [];
        const eventRegsData = eventRegsResult.data || [];

        // Build UserSession object
        const derivedPlainPassword = regDetails.plainPassword || '';
        const user: UserSession = {
          fullName: profileRow.full_name,
          rollNo: profileRow.roll_no,
          branch: profileRow.branch,
          email: profileRow.email,
          role: profileRow.role || 'student',
          phoneNo: profileRow.phone_no,
          password: profileRow.password_hash,
          plainPassword: derivedPlainPassword,
          registeredEvents: profileRow.registered_events || [],
          registrationDetails: regDetails,
          lastLoginAt: profileRow.last_login_at || undefined
        };

        // Merge login regs if any
        loginRegsData.forEach((row: any) => {
          const isHashed = row.password && (row.password.startsWith('$2') || row.password.includes(':'));
          if (row.full_name && (!user.fullName || user.fullName === 'Student')) user.fullName = row.full_name;
          if (row.phone_no && !user.phoneNo) user.phoneNo = row.phone_no;
          if (isHashed && !user.password) user.password = row.password;
          if (!isHashed && !user.plainPassword) user.plainPassword = row.password;
        });

        // Merge event registrations
        eventRegsData.forEach((row: any) => {
          if (!user.registeredEvents.includes(row.event_id)) {
            user.registeredEvents.push(row.event_id);
          }
          if (!user.registrationDetails) {
            user.registrationDetails = {};
          }
          if (!user.registrationDetails[row.event_id]) {
            user.registrationDetails[row.event_id] = {
              phoneNo: row.phone_no || user.phoneNo || '',
              teamName: row.team_name || undefined,
              status: row.status || 'confirmed',
              teammates: row.teammates || []
            };
          }
        });

        await setCache(cacheKeyIndividual, user, 180);
        return user;
      }
    } catch (err) {
      console.warn('Supabase fetch single user failed, falling back to full users fetch:', err);
    }
  }

  // Fallback to fetch all users and filter
  const users = await getUsersFromDb();
  return users.find(u => u.rollNo?.toUpperCase() === rollUpper);
}

// Fetch user profile by email or roll number
export async function getUserByEmailOrRollNo(email: string, rollNo: string): Promise<UserSession | undefined> {
  const emailLower = email.trim().toLowerCase();
  const rollUpper = rollNo.trim().toUpperCase();

  // Try to use the cached all users first if available
  const cacheKeyAll = 'cache:users:all';
  const cachedUsers = await getCache<UserSession[]>(cacheKeyAll);
  if (cachedUsers && Array.isArray(cachedUsers)) {
    return cachedUsers.find(u => u.email?.toLowerCase() === emailLower || u.rollNo?.toUpperCase() === rollUpper);
  }

  // Try to check by roll first
  const cachedUserByRoll = await getCache<UserSession>(`cache:user:roll:${rollUpper}`);
  if (cachedUserByRoll) {
    return cachedUserByRoll;
  }

  if (isSupabaseConfigured) {
    try {
      const { data: profileRow } = await supabaseAdmin
        .from('profiles')
        .select('roll_no')
        .or(`email.eq.${emailLower},roll_no.eq.${rollUpper}`)
        .maybeSingle();

      if (profileRow) {
        return await getUserProfileFromDb(profileRow.roll_no);
      }
    } catch (err) {
      console.warn('Supabase fetch user by email/roll failed, falling back:', err);
    }
  }

  const users = await getUsersFromDb();
  return users.find(u => u.email?.toLowerCase() === emailLower || u.rollNo?.toUpperCase() === rollUpper);
}

export async function saveUserToDb(user: UserSession): Promise<void> {
  const updatedUser: UserSession = {
    ...user,
    plainPassword: user.plainPassword || (user.registrationDetails as any)?.plainPassword || ''
  };

  const db = readDb();
  const existingIdx = db.users.findIndex(u => u.email.toLowerCase() === updatedUser.email.toLowerCase());
  if (existingIdx >= 0) {
    db.users[existingIdx] = updatedUser;
  } else {
    db.users.push(updatedUser);
  }
  writeDb(db);

  if (isSupabaseConfigured) {
    try {
      const registrationDetails = {
        ...(updatedUser.registrationDetails || {}),
        plainPassword: updatedUser.plainPassword || ''
      };

      const userPayload: any = {
        full_name: updatedUser.fullName,
        roll_no: updatedUser.rollNo,
        branch: updatedUser.branch,
        email: updatedUser.email,
        role: updatedUser.role || 'student',
        phone_no: updatedUser.phoneNo,
        password_hash: updatedUser.password,
        registered_events: updatedUser.registeredEvents,
        registration_details: registrationDetails,
        last_login_at: updatedUser.lastLoginAt || new Date().toISOString()
      };

      let { error } = await supabaseAdmin.from('profiles').upsert(userPayload, { onConflict: 'email' });

      if (error && error.message?.includes('last_login_at')) {
        delete userPayload.last_login_at;
        const fallback = await supabaseAdmin.from('profiles').upsert(userPayload, { onConflict: 'email' });
        error = fallback.error;
      }

      if (error) {
        console.error('Supabase profile sync error:', error);
      }
    } catch (err) {
      console.error('Failed to sync user to Supabase:', err);
    }
  }

  await invalidateCache('cache:users:all');
  if (user.rollNo) {
    await invalidateCache(`cache:user:roll:${user.rollNo.trim().toUpperCase()}`);
  }
}

export async function deleteUserFromDb(email: string, rollNo?: string): Promise<void> {
  const emailLower = (email || '').trim().toLowerCase();
  const rollUpper = (rollNo || '').trim().toUpperCase();

  const db = readDb();
  db.users = (db.users || []).filter(u => {
    const matchEmail = Boolean(emailLower && u.email?.toLowerCase() === emailLower);
    const matchRoll  = Boolean(rollUpper && u.rollNo?.toUpperCase() === rollUpper);
    return !(matchEmail || matchRoll);
  });
  writeDb(db);

  if (isSupabaseConfigured) {
    try {
      if (emailLower) {
        await supabaseAdmin.from('profiles').delete().ilike('email', emailLower);
        await supabaseAdmin.from('login_registrations').delete().ilike('email', emailLower);
        await supabaseAdmin.from('event_registrations').delete().ilike('user_email', emailLower);
      }
      if (rollUpper) {
        await supabaseAdmin.from('profiles').delete().ilike('roll_no', rollUpper);
        await supabaseAdmin.from('login_registrations').delete().ilike('roll_no', rollUpper);
      }
    } catch (err) {
      console.error('Failed to delete user from Supabase:', err);
    }
  }

  await invalidateCache('cache:users:all');
  if (rollNo) {
    await invalidateCache(`cache:user:roll:${rollNo.trim().toUpperCase()}`);
  }
}

export async function saveToLoginRegistrations(
  user: UserSession,
  actionType: 'registration' | 'login' = 'registration',
  plainPassword?: string
): Promise<void> {
  if (isSupabaseConfigured) {
    try {
      const passwordToSave = plainPassword || user.plainPassword || user.password || user.rollNo;
      const { error } = await supabaseAdmin.from('login_registrations').insert({
        full_name: user.fullName,
        roll_no: user.rollNo,
        branch: user.branch,
        email: user.email,
        password: passwordToSave,
        phone_no: user.phoneNo || '',
        action_type: actionType,
        created_at: new Date().toISOString()
      });

      if (error) {
        console.error('Supabase login_registrations sync error:', error);
      }
    } catch (err) {
      console.error('Failed to sync to login_registrations:', err);
    }
  }
}

// ----------------------------------------------------------
// 3. TEAMS
// ----------------------------------------------------------
export async function getTeamsFromDb(): Promise<TeamItem[]> {
  const cacheKey = 'cache:teams:all';
  const cachedTeams = await getCache<TeamItem[]>(cacheKey);
  if (Array.isArray(cachedTeams)) {
    return cachedTeams;
  }

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin.from('teams').select('*');
      if (!error && data) {
        const teams: TeamItem[] = data.map((row: any) => ({
          teamCode: row.team_code,
          teamName: row.team_name,
          eventId: row.event_id,
          leaderEmail: row.leader_email,
          leaderPhone: row.leader_phone,
          paymentStatus: row.payment_status,
          members: row.members || [],
          substitutes: row.substitutes || [],
          createdAt: row.created_at
        }));

        await setCache(cacheKey, teams, 180);
        return teams;
      }
    } catch (err) {
      console.warn('Supabase fetch teams failed, using local DB:', err);
    }
  }

  return readDb().teams || [];
}

export async function saveTeamToDb(team: TeamItem): Promise<void> {
  const db = readDb();
  if (!db.teams) db.teams = [];
  const idx = db.teams.findIndex(t => t.teamCode === team.teamCode);
  if (idx >= 0) {
    db.teams[idx] = team;
  } else {
    db.teams.push(team);
  }
  writeDb(db);

  if (isSupabaseConfigured) {
    try {
      await supabaseAdmin.from('teams').upsert({
        team_code: team.teamCode,
        team_name: team.teamName,
        event_id: team.eventId,
        leader_email: team.leaderEmail,
        leader_phone: team.leaderPhone,
        payment_status: team.paymentStatus,
        members: team.members,
        substitutes: team.substitutes,
        created_at: team.createdAt
      }, { onConflict: 'team_code' });
    } catch (err) {
      console.error('Failed to sync team to Supabase:', err);
    }
  }

  await invalidateCache('cache:teams:all');
}

export async function addPlayerToTeamInDb(
  teamCode: string,
  player: { name: string; rollNo: string; email?: string },
  isSubstitute: boolean = false
): Promise<TeamItem> {
  const teams = await getTeamsFromDb();
  const team = teams.find(t => t.teamCode === teamCode);
  if (!team) {
    throw new Error(`Team with code "${teamCode}" not found.`);
  }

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
  if (!team) {
    throw new Error(`Team with code "${teamCode}" not found.`);
  }

  const cleanRoll = rollNo.trim().toUpperCase();
  team.members = team.members.filter(m => m.rollNo.trim().toUpperCase() !== cleanRoll);
  if (team.substitutes) {
    team.substitutes = team.substitutes.filter(s => s.rollNo.trim().toUpperCase() !== cleanRoll);
  }

  await saveTeamToDb(team);
  return team;
}

// ----------------------------------------------------------
// 4. ANNOUNCEMENTS
// ----------------------------------------------------------
export async function getAnnouncementsFromDb(): Promise<Announcement[]> {
  const cacheKey = 'cache:announcements:all';
  const cachedAnnouncements = await getCache<Announcement[]>(cacheKey);
  if (Array.isArray(cachedAnnouncements)) {
    return cachedAnnouncements;
  }

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        const announcements: Announcement[] = data.map((a: any) => ({
          id: a.id,
          title: a.title,
          time: a.date || 'Recently',
          type: a.priority === 'high' ? 'urgent' : (a.priority === 'medium' ? 'highlight' : 'info')
        }));

        await setCache(cacheKey, announcements, 300);
        return announcements;
      }
    } catch (err) {
      console.warn('Supabase fetch announcements failed, using local DB:', err);
    }
  }

  return readDb().announcements || [];
}

export async function saveAnnouncementToDb(announcement: Announcement): Promise<void> {
  const db = readDb();
  if (!db.announcements) db.announcements = [];
  const idx = db.announcements.findIndex(a => a.id === announcement.id);
  if (idx >= 0) {
    db.announcements[idx] = announcement;
  } else {
    db.announcements.unshift(announcement);
  }
  writeDb(db);

  if (isSupabaseConfigured) {
    try {
      await supabaseAdmin.from('announcements').upsert({
        id: announcement.id,
        title: announcement.title,
        content: announcement.title,
        date: announcement.time || 'Just now',
        priority: announcement.type === 'urgent' ? 'high' : (announcement.type === 'highlight' ? 'medium' : 'low'),
        category: announcement.type || 'general'
      }, { onConflict: 'id' });
    } catch (err) {
      console.error('Failed to sync announcement to Supabase:', err);
    }
  }

  await invalidateCache('cache:announcements:all');
}

export async function deleteAnnouncementFromDb(id: string): Promise<void> {
  const db = readDb();
  if (db.announcements) {
    db.announcements = db.announcements.filter(a => a.id !== id);
    writeDb(db);
  }

  if (isSupabaseConfigured) {
    try {
      await supabaseAdmin.from('announcements').delete().eq('id', id);
    } catch (err) {
      console.error('Failed to delete announcement from Supabase:', err);
    }
  }

  await invalidateCache('cache:announcements:all');
}

// ----------------------------------------------------------
// 5. SETTINGS / OFFLINE DESK PASSWORD
// ----------------------------------------------------------
export async function getOfflineDeskPasswordFromDb(): Promise<string> {
  const cacheKey = 'cache:settings:offline_password';
  const cached = await getCache<string>(cacheKey);
  if (cached && typeof cached === 'string') {
    return cached;
  }

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin
        .from('settings')
        .select('value')
        .eq('key', 'offline_password')
        .single();

      if (!error && data?.value) {
        await setCache(cacheKey, data.value);
        return data.value;
      }
    } catch (err) {
      console.error('Error fetching offline password from Supabase settings table:', err);
    }
  }

  const db = readDb();
  if (db.settings?.offlinePassword) {
    await setCache(cacheKey, db.settings.offlinePassword);
    return db.settings.offlinePassword;
  }

  const defaultPassword = process.env.OFFLINE_DESK_PASSWORD || 'OFFLINE2026';
  await setCache(cacheKey, defaultPassword);
  return defaultPassword;
}

export async function setOfflineDeskPasswordInDb(newPassword: string): Promise<void> {
  const db = readDb();
  db.settings = {
    ...db.settings,
    offlinePassword: newPassword,
  };
  writeDb(db);

  if (isSupabaseConfigured) {
    try {
      await supabaseAdmin.from('settings').upsert(
        { key: 'offline_password', value: newPassword, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      );
    } catch (err) {
      console.error('Failed to sync offline password to Supabase settings:', err);
    }
  }

  const cacheKey = 'cache:settings:offline_password';
  await setCache(cacheKey, newPassword);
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

  const db = readDb();
  let enableOnlinePayment = db.settings?.enableOnlinePayment ?? false;
  let preRegistrationOnly = db.settings?.preRegistrationOnly ?? false;
  let razorpayKeyId = db.settings?.razorpayKeyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
  let razorpayKeySecret = db.settings?.razorpayKeySecret || process.env.RAZORPAY_KEY_SECRET || '';

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin
        .from('settings')
        .select('key, value');

      if (!error && Array.isArray(data)) {
        const enableOnlineObj = data.find(item => item.key === 'enable_online_payment');
        const preRegObj = data.find(item => item.key === 'pre_registration_only');
        const rzpIdObj = data.find(item => item.key === 'razorpay_key_id');
        const rzpSecretObj = data.find(item => item.key === 'razorpay_key_secret');

        if (enableOnlineObj) enableOnlinePayment = enableOnlineObj.value === 'true';
        if (preRegObj) preRegistrationOnly = preRegObj.value === 'true';
        if (rzpIdObj) razorpayKeyId = rzpIdObj.value;
        if (rzpSecretObj) razorpayKeySecret = rzpSecretObj.value;
      }
    } catch (err) {
      console.error('Error fetching settings from Supabase:', err);
    }
  }

  const settings = {
    enableOnlinePayment,
    preRegistrationOnly,
    razorpayKeyId,
    razorpayKeySecret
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
  const db = readDb();
  db.settings = {
    ...db.settings,
    enableOnlinePayment: newSettings.enableOnlinePayment,
    ...(newSettings.preRegistrationOnly !== undefined && { preRegistrationOnly: newSettings.preRegistrationOnly }),
    ...(newSettings.razorpayKeyId !== undefined && { razorpayKeyId: newSettings.razorpayKeyId }),
    ...(newSettings.razorpayKeySecret !== undefined && { razorpayKeySecret: newSettings.razorpayKeySecret }),
  };
  writeDb(db);

  if (isSupabaseConfigured) {
    try {
      const { error } = await supabaseAdmin.from('settings').upsert(
        [
          { key: 'enable_online_payment', value: String(newSettings.enableOnlinePayment), updated_at: new Date().toISOString() },
          ...(newSettings.preRegistrationOnly !== undefined ? [{ key: 'pre_registration_only', value: String(newSettings.preRegistrationOnly), updated_at: new Date().toISOString() }] : []),
          ...(newSettings.razorpayKeyId !== undefined ? [{ key: 'razorpay_key_id', value: newSettings.razorpayKeyId, updated_at: new Date().toISOString() }] : []),
          ...(newSettings.razorpayKeySecret !== undefined ? [{ key: 'razorpay_key_secret', value: newSettings.razorpayKeySecret, updated_at: new Date().toISOString() }] : []),
        ],
        { onConflict: 'key' }
      );
      if (error) {
        console.error('Supabase settings upsert error:', error);
      }
    } catch (err) {
      console.error('Failed to sync payment settings to Supabase:', err);
    }
  }

  const cacheKey = 'cache:settings:payment_settings';
  // Update cache directly to prevent race conditions or cache latency
  await setCache(cacheKey, {
    enableOnlinePayment: db.settings.enableOnlinePayment,
    preRegistrationOnly: db.settings.preRegistrationOnly ?? false,
    razorpayKeyId: db.settings.razorpayKeyId || '',
    razorpayKeySecret: db.settings.razorpayKeySecret || '',
  });
}

export async function getSmtpSettingsFromDb(): Promise<{
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  emailFrom: string;
}> {
  const db = readDb();
  return {
    smtpHost: (db.settings as any)?.smtpHost || process.env.SMTP_HOST || '',
    smtpPort: Number((db.settings as any)?.smtpPort || process.env.SMTP_PORT || 587),
    smtpUser: (db.settings as any)?.smtpUser || process.env.SMTP_USER || '',
    smtpPass: (db.settings as any)?.smtpPass || process.env.SMTP_PASS || '',
    emailFrom: (db.settings as any)?.emailFrom || process.env.EMAIL_FROM || 'noreply@faces2026.com',
  };
}

export async function saveSmtpSettingsToDb(newSettings: {
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  emailFrom?: string;
}): Promise<void> {
  const db = readDb();
  db.settings = {
    ...db.settings,
    ...newSettings,
  };
  writeDb(db);
}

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
  const db = readDb();
  return (db as any).auditLogs || [];
}

export async function logAuditActivity(params: {
  action: string;
  category?: string;
  actor: string;
  details: string;
}): Promise<void> {
  const db = readDb();
  if (!(db as any).auditLogs) {
    (db as any).auditLogs = [];
  }
  (db as any).auditLogs.unshift({
    id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    action: params.action,
    category: params.category || 'system',
    actor: params.actor,
    details: params.details,
    timestamp: new Date().toISOString(),
  });
  writeDb(db);
}

// ----------------------------------------------------------
// 6. PAYMENT STATUS SYNC TO SUPABASE
// ----------------------------------------------------------
export async function updateEventPaymentInSupabase(params: { eventId: string; rollNo: string; razorpayPaymentId: string; status?: string }): Promise<void> {
  const { eventId, rollNo, razorpayPaymentId, status = 'paid' } = params;
  if (!isSupabaseConfigured) return;
  try {
    const { error } = await supabaseAdmin
      .from('event_registrations')
      .update({ status, razorpay_payment_id: razorpayPaymentId })
      .eq('event_id', eventId)
      .eq('roll_no', rollNo);
    if (error) {
      console.error('Failed to sync payment status to Supabase:', error);
      throw new Error(error.message);
    }
  } catch (err) {
    console.error('Error updating payment status in Supabase:', err);
    throw err;
  }
}
