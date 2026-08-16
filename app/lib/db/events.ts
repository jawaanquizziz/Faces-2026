/**
 * app/lib/db/events.ts
 *
 * Domain Database Layer — Events Management
 * Handles event retrieval with live slot/team calculations, event persistence, and cascades.
 */

import { EventItem } from '../mockDb';
import { query, withTransaction } from '../pg';
import { getCache, setCache, invalidateCache } from '../redis';

let columnsEnsured = false;

export async function ensureEventsColumns(): Promise<void> {
  if (columnsEnsured) return;
  try {
    await query(`
      ALTER TABLE public.events ADD COLUMN IF NOT EXISTS time_slots JSONB DEFAULT '[]'::jsonb;
      ALTER TABLE public.events ADD COLUMN IF NOT EXISTS club TEXT DEFAULT 'Council';
      ALTER TABLE public.events ADD COLUMN IF NOT EXISTS whatsapp_link TEXT DEFAULT '';
    `);
    columnsEnsured = true;
  } catch (err: any) {
    console.error('[db/events] ensureEventsColumns error:', err.message);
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
