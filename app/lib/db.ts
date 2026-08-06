import fs from 'fs';
import path from 'path';
import { EventItem, UserSession, Announcement, ANNOUNCEMENTS, INITIAL_EVENTS } from './mockDb';
import { supabaseAdmin, isSupabaseConfigured } from './supabase/admin';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

export interface DbData {
  events: EventItem[];
  users: UserSession[];
  announcements?: Announcement[];
}

function initDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({
      events: INITIAL_EVENTS,
      users: [],
      announcements: ANNOUNCEMENTS
    }, null, 2));
  }
}

export function readDb(): DbData {
  initDb();
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  const parsed = JSON.parse(data);
  if (!parsed.events || parsed.events.length === 0) {
    parsed.events = INITIAL_EVENTS;
  } else {
    parsed.events = parsed.events.map((e: EventItem) => ({
      ...e,
      date: e.date ? e.date.replace(/Feb 12/g, 'Aug 19').replace(/Feb 13/g, 'Aug 20').replace(/Feb 14/g, 'Aug 21') : `Day ${e.day} - Aug ${18 + Number(e.day)}`
    }));
  }
  if (!parsed.announcements) {
    parsed.announcements = ANNOUNCEMENTS;
  }
  return parsed;
}

export function writeDb(data: DbData) {
  initDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ==========================================================
// SUPABASE HYBRID ASYNC DB HELPER FUNCTIONS
// ==========================================================

export async function getEventsFromDb(): Promise<EventItem[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin
        .from('events')
        .select('*')
        .order('category', { ascending: true })
        .order('day', { ascending: true });

      if (!error && data && data.length > 0) {
        return data.map((row: any) => ({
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
          price: row.price
        }));
      }
    } catch (err) {
      console.warn('Supabase fetch failed, falling back to local db:', err);
    }
  }

  return readDb().events;
}

export async function getUsersFromDb(): Promise<UserSession[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin.from('profiles').select('*');
      if (!error && data) {
        return data.map((row: any) => ({
          fullName: row.full_name,
          rollNo: row.roll_no,
          branch: row.branch,
          email: row.email,
          phoneNo: row.phone_no,
          password: row.password_hash,
          registeredEvents: row.registered_events || [],
          registrationDetails: row.registration_details || {}
        }));
      }
    } catch (err) {
      console.warn('Supabase fetch users failed, falling back to local db:', err);
    }
  }

  return readDb().users;
}

export async function saveUserToDb(user: UserSession): Promise<void> {
  // Always update local file db as backup
  const db = readDb();
  const existingIdx = db.users.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());
  if (existingIdx >= 0) {
    db.users[existingIdx] = user;
  } else {
    db.users.push(user);
  }
  writeDb(db);

  if (isSupabaseConfigured) {
    try {
      await supabaseAdmin.from('profiles').upsert({
        full_name: user.fullName,
        roll_no: user.rollNo,
        branch: user.branch,
        email: user.email,
        phone_no: user.phoneNo,
        password_hash: user.password,
        registered_events: user.registeredEvents,
        registration_details: user.registrationDetails
      }, { onConflict: 'email' });
    } catch (err) {
      console.error('Failed to sync user to Supabase:', err);
    }
  }
}
