/**
 * app/lib/db/users.ts
 *
 * Domain Database Layer — Users and Profiles
 * Handles profile retrieval, authentication sessions, profile updates, cascading user deletions, and login audits.
 */

import { UserSession } from '../mockDb';
import { query, withTransaction } from '../pg';
import { getCache, setCache, invalidateCache } from '../redis';

export function mapRowToUserSession(row: any): UserSession {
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

  try {
    const { rows } = await query<any>('SELECT * FROM public.profiles ORDER BY created_at ASC');
    const users = rows.map(mapRowToUserSession);

    if (users.length > 0) {
      await setCache(cacheKey, users, 180);
    }
    return users;
  } catch (pgErr: any) {
    console.warn('[db/users] PostgreSQL query failed, attempting Supabase fallback:', pgErr.message);
    const { isSupabaseConfigured, supabaseAdmin } = await import('../supabase/admin');
    if (isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: true });

      if (!error && data) {
        return data.map(mapRowToUserSession);
      }
    }
    throw pgErr;
  }
}

export async function getUserProfileFromDb(rollNo: string): Promise<UserSession | undefined> {
  const cleanRoll = rollNo.trim().toUpperCase();
  try {
    const { rows } = await query<any>(
      'SELECT * FROM public.profiles WHERE UPPER(roll_no)=$1 LIMIT 1',
      [cleanRoll]
    );
    return rows.length > 0 ? mapRowToUserSession(rows[0]) : undefined;
  } catch (pgErr: any) {
    console.warn('[db/users] getUserProfileFromDb PG failed, attempting Supabase fallback:', pgErr.message);
    const { isSupabaseConfigured, supabaseAdmin } = await import('../supabase/admin');
    if (isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .ilike('roll_no', cleanRoll)
        .maybeSingle();

      if (!error && data) {
        return mapRowToUserSession(data);
      }
    }
    return undefined;
  }
}

export async function getUserByEmailFromDb(email: string): Promise<UserSession | undefined> {
  const cleanEmail = email.trim().toLowerCase();
  try {
    const { rows } = await query<any>(
      'SELECT * FROM public.profiles WHERE LOWER(email)=$1 LIMIT 1',
      [cleanEmail]
    );
    return rows.length > 0 ? mapRowToUserSession(rows[0]) : undefined;
  } catch (pgErr: any) {
    console.warn('[db/users] getUserByEmailFromDb PG failed, attempting Supabase fallback:', pgErr.message);
    const { isSupabaseConfigured, supabaseAdmin } = await import('../supabase/admin');
    if (isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .ilike('email', cleanEmail)
        .maybeSingle();

      if (!error && data) {
        return mapRowToUserSession(data);
      }
    }
    return undefined;
  }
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

  try {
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
    await invalidateCache('cache:events:all');
  } catch (pgErr: any) {
    console.warn('[db/users] saveUserToDb PG failed, attempting Supabase fallback:', pgErr.message);
    const { isSupabaseConfigured, supabaseAdmin } = await import('../supabase/admin');
    if (isSupabaseConfigured) {
      const { error } = await supabaseAdmin.from('profiles').upsert(
        {
          email: user.email.toLowerCase(),
          full_name: user.fullName,
          roll_no: user.rollNo.toUpperCase(),
          branch: user.branch,
          role: user.role || 'student',
          phone_no: user.phoneNo || '',
          password_hash: user.password || '',
          registered_events: Array.isArray(user.registeredEvents) ? user.registeredEvents : [],
          registration_details: registrationDetails,
          last_login_at: user.lastLoginAt || new Date().toISOString(),
        },
        { onConflict: 'email' }
      );
      if (error) {
        console.error('[db/users] saveUserToDb Supabase upsert error:', error.message);
      }
      await invalidateCache('cache:users:all');
      await invalidateCache('cache:events:all');
    } else {
      throw pgErr;
    }
  }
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
    console.warn('[db/users] saveToLoginRegistrations PG error, attempting Supabase fallback:', err.message);
    try {
      const { isSupabaseConfigured, supabaseAdmin } = await import('../supabase/admin');
      if (isSupabaseConfigured) {
        await supabaseAdmin.from('login_registrations').insert({
          full_name: user.fullName,
          roll_no: user.rollNo,
          branch: user.branch,
          email: user.email,
          password: passwordToSave,
          phone_no: user.phoneNo || '',
          action_type: actionType,
          created_at: new Date().toISOString(),
        });
      }
    } catch (sbErr: any) {
      console.error('[db/users] saveToLoginRegistrations Supabase error:', sbErr.message);
    }
  }
}
