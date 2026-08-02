import fs from 'fs';
import path from 'path';
import { EventItem, UserSession, Announcement, ANNOUNCEMENTS } from './mockDb';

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
    const { INITIAL_EVENTS } = require('./mockDb');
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
  if (!parsed.announcements) {
    parsed.announcements = ANNOUNCEMENTS;
  }
  return parsed;
}

export function writeDb(data: DbData) {
  initDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}
