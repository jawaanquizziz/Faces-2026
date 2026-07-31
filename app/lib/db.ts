import fs from 'fs';
import path from 'path';
import { EventItem, UserSession } from './mockDb';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

function initDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    // Dynamically require to avoid cyclic dependencies or compiler ordering issues
    const { INITIAL_EVENTS } = require('./mockDb');
    fs.writeFileSync(DB_PATH, JSON.stringify({
      events: INITIAL_EVENTS,
      users: []
    }, null, 2));
  }
}

export function readDb(): { events: EventItem[]; users: UserSession[] } {
  initDb();
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

export function writeDb(data: { events: EventItem[]; users: UserSession[] }) {
  initDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}
