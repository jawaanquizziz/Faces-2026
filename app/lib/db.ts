import fs from 'fs';
import path from 'path';
import { EventItem, UserSession, Announcement, TeamItem } from './mockDb';
import { supabaseAdmin, isSupabaseConfigured } from './supabase/admin';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

export interface DbData {
  events: EventItem[];
  users: UserSession[];
  announcements?: Announcement[];
  teams?: TeamItem[];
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
      teams: []
    }, null, 2));
  }
}

export function readDb(): DbData {
  initDb();
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  const parsed = JSON.parse(data);
  return {
    events: parsed.events || [],
    users: parsed.users || [],
    announcements: parsed.announcements || [],
    teams: parsed.teams || []
  };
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

      if (!error && data) {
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
          price: row.price,
          isLocked: row.is_locked || false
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
      await supabaseAdmin.from('events').upsert({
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
        is_locked: event.isLocked
      }, { onConflict: 'id' });
    } catch (err) {
      console.error('Failed to sync event to Supabase:', err);
    }
  }
}

export async function getTeamsFromDb(): Promise<TeamItem[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin.from('teams').select('*');
      if (!error && data) {
        return data.map((row: any) => ({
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
      }
    } catch (err) {
      console.warn('Supabase fetch teams failed, falling back to local db:', err);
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
}
