/**
 * app/lib/db/announcements.ts
 *
 * Domain Database Layer — Announcements Management
 * Handles fetching, creation, updating, and deletion of festival announcements.
 */

import { Announcement } from '../mockDb';
import { query } from '../pg';
import { getCache, setCache, invalidateCache } from '../redis';

export function mapRowToAnnouncement(row: any): Announcement {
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
