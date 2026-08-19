export interface Teammate {
  name: string;
  rollNo: string;
  branch?: string;
  email?: string;
  inviteStatus?: 'pending' | 'accepted' | 'declined';
}

export interface EventRegistrationDetail {
  phoneNo: string;
  teamName?: string;
  teamCode?: string;
  isLeader?: boolean;
  status?: 'pending_acceptance' | 'pending_payment' | 'confirmed';
  paymentStatus?: 'pending_members' | 'ready_for_payment' | 'unpaid' | 'paid';
  paymentMethod?: string;
  paymentId?: string;
  orderId?: string;
  teammates?: Teammate[];
  substitutes?: Teammate[];
  winningPoints?: number;
  gamePlays?: number;
  rushManiaPoints?: Record<string, number>;
  paidAt?: string;
  updatedAt?: string;
}



export interface TeamItem {
  teamCode: string; // 5-digit numeric string e.g. "58392"
  teamName: string;
  eventId: string;
  leaderEmail: string;
  leaderPhone: string;
  members: { name: string; rollNo: string; email?: string }[];
  substitutes?: { name: string; rollNo: string; email?: string }[];
  paymentStatus?: 'pending_members' | 'ready_for_payment' | 'paid';
  createdAt: string;
}

export interface TimeSlot {
  id: string;
  slotName: string;
  time: string;
  maxCapacity: number;
  bookedCount?: number;
}

export interface EventItem {
  id: string;
  title: string;
  category: 'sports' | 'cultural';
  day: number; // 1, 2, 3
  type: 'solo' | 'duo' | 'team';
  date: string;
  time: string;
  venue: string;
  coordinators: string[];
  maxParticipants: number;
  registeredCount: number;
  description: string;
  rules: string[];
  price?: number;
  isLocked?: boolean;
  isVisible?: boolean;
  maxTeamSize?: number; // Configurable players per team (Duo default = 2, Team default = 5)
  maxSubstitutes?: number; // Configurable substitutes count per team (default = 0 or 2)
  timeSlots?: TimeSlot[]; // Configurable event batches / time slots
  club?: string; // Storing the club associated with the event
  whatsappLink?: string;
}

export interface UserSession {
  fullName: string;
  rollNo: string;
  branch: string;
  email: string;
  role?: 'student' | 'admin' | 'offline_desk' | string;
  password?: string;
  plainPassword?: string;
  phoneNo?: string;
  actionType?: string;
  registeredEvents: string[];

  registrationDetails?: Record<string, EventRegistrationDetail>; // maps eventId -> registration data
  lastLoginAt?: string;
}

export const INITIAL_EVENTS: EventItem[] = [];

export interface Announcement {
  id: string;
  title: string;
  time: string;
  type: 'urgent' | 'info' | 'highlight';
}

export const ANNOUNCEMENTS: Announcement[] = [];

export interface MatchBracket {
  round: string;
  matches: {
    id: string;
    team1: string;
    score1?: number;
    team2: string;
    score2?: number;
    status: 'upcoming' | 'live' | 'completed';
    time?: string;
  }[];
}

export const FOOTBALL_BRACKET: MatchBracket[] = [
  {
    round: 'Quarter Finals',
    matches: [
      { id: 'q1', team1: 'CSE Strikerz', score1: 3, team2: 'ECE United', score2: 1, status: 'completed' },
      { id: 'q2', team1: 'ME Warriors', score1: 0, team2: 'CIVIL Kings', score2: 2, status: 'completed' },
      { id: 'q3', team1: 'EEE Titans', score1: 2, team2: 'IT Wolves', score2: 2, status: 'completed', time: 'EEE (4-3 penalties)' },
      { id: 'q4', team1: 'MCA Challengers', team2: 'MBA Dynamos', status: 'upcoming', time: 'Day 2, 09:00 AM' }
    ]
  },
  {
    round: 'Semi Finals',
    matches: [
      { id: 's1', team1: 'CSE Strikerz', team2: 'CIVIL Kings', status: 'upcoming', time: 'Day 2, 11:30 AM' },
      { id: 's2', team1: 'EEE Titans', team2: 'TBD (Winner Q4)', status: 'upcoming', time: 'Day 2, 01:00 PM' }
    ]
  },
  {
    round: 'Finals',
    matches: [
      { id: 'f1', team1: 'TBD (Winner S1)', team2: 'TBD (Winner S2)', status: 'upcoming', time: 'Day 3, 04:00 PM' }
    ]
  }
];

const isClient = typeof window !== 'undefined';
let cachedEventsInMemory: EventItem[] | null = null;

export async function getEvents(forceRefresh = false): Promise<EventItem[]> {
  if (!isClient) return INITIAL_EVENTS;
  if (!forceRefresh && cachedEventsInMemory && cachedEventsInMemory.length > 0) {
    return cachedEventsInMemory;
  }

  try {
    if (!forceRefresh) {
      const saved = sessionStorage.getItem('faces_events_cache');
      if (saved) {
        cachedEventsInMemory = JSON.parse(saved);
        fetch('/api/events')
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (Array.isArray(data) && data.length > 0) {
              cachedEventsInMemory = data;
              sessionStorage.setItem('faces_events_cache', JSON.stringify(data));
            }
          })
          .catch(() => {});
        return cachedEventsInMemory!;
      }
    }
  } catch {}

  try {
    const res = await fetch('/api/events');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        cachedEventsInMemory = data;
        try {
          sessionStorage.setItem('faces_events_cache', JSON.stringify(data));
        } catch {}
        return data;
      }
    }
  } catch (e) {
    console.warn('Failed to fetch events from API:', e);
  }

  return INITIAL_EVENTS;
}

export function saveUserSession(user: UserSession): void {
  if (!isClient) return;
  const safeUser: UserSession = {
    ...user,
    registeredEvents: user.registeredEvents || [],
    registrationDetails: user.registrationDetails || {},
  };
  const sessionStr = JSON.stringify(safeUser);
  try {
    localStorage.setItem('faces_session', sessionStr);
    sessionStorage.setItem('faces_session', sessionStr);
  } catch (e) {
    console.warn('Failed to save session:', e);
  }
}

export function getUserSession(): UserSession | null {
  if (!isClient) return null;
  const data = localStorage.getItem('faces_session') || sessionStorage.getItem('faces_session');
  if (!data) return null;
  try {
    const parsed = JSON.parse(data);
    return {
      ...parsed,
      registeredEvents: parsed.registeredEvents || [],
      registrationDetails: parsed.registrationDetails || {},
    };
  } catch {
    return null;
  }
}

export function getAnnouncements(): Announcement[] {
  return ANNOUNCEMENTS;
}

export async function loginUser(rollNo: string, passwordEntered: string): Promise<UserSession> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rollNo, password: passwordEntered })
  });
  
  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: 'Server returned an invalid response.' };
  }

  if (!res.ok) {
    throw new Error(data.error || 'Invalid credentials. Check your roll number and password!');
  }
  
  const user: UserSession = data.user || data;
  user.plainPassword = passwordEntered;
  saveUserSession(user);
  return user;
}

export async function registerUser(
  fullName: string, 
  rollNo: string, 
  branch: string, 
  email: string, 
  passwordGenerated: string,
  phoneNo?: string
): Promise<UserSession> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName, rollNo, branch, email, password: passwordGenerated, phoneNo })
  });
  
  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: 'Server returned an invalid response.' };
  }

  if (!res.ok) {
    throw new Error(data.error || 'Registration failed.');
  }
  
  const user: UserSession = data.user || data;
  user.plainPassword = passwordGenerated;
  saveUserSession(user);
  return user;
}

export function logoutUser(): void {
  if (!isClient) return;
  localStorage.removeItem('faces_session');
  sessionStorage.removeItem('faces_session');
}

export async function toggleEventRegistration(
  eventId: string, 
  detail?: EventRegistrationDetail
): Promise<UserSession | null> {
  if (!isClient) return null;
  const session = getUserSession();
  if (!session) return null;
  
  const res = await fetch('/api/events/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ eventId, email: session.email, detail })
  });
  
  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: 'Server returned an invalid response.' };
  }

  if (!res.ok) {
    throw new Error(data.error || 'Event registration toggle failed.');
  }
  
  const updatedUser = data;
  sessionStorage.setItem('faces_session', JSON.stringify(updatedUser));
  return updatedUser;
}
