// Thin client-side wrappers over the existing /api/* routes.
// The real database work (Supabase + Redis + local JSON fallback) happens in
// app/lib/db.ts. These helpers just hide fetch boilerplate from the UI layer.

import type { EventItem, UserSession, Announcement } from './adminTypes';

export interface StudentUpdatePayload {
  email: string;
  fullName?: string;
  rollNo?: string;
  branch?: string;
  phoneNo?: string;
  password?: string;
}

export interface AdminLoginResult {
  success: boolean;
  message?: string;
  error?: string;
  admin?: { fullName: string; email: string; role: string };
}

/** Fetch the published events list (cached server-side via Redis). */
export async function fetchEvents(): Promise<EventItem[]> {
  const res = await fetch('/api/events', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Failed to fetch events from Supabase.');
  }
  return res.json();
}

/** Fetch all registered users (admin endpoint — bypasses student-facing RLS). */
export async function fetchUsers(): Promise<UserSession[]> {
  const res = await fetch('/api/admin/users', { cache: 'no-store' });
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('UNAUTHORIZED_ADMIN');
    }
    throw new Error('Failed to fetch users from Supabase.');
  }
  return res.json();
}

/** Fetch the announcements list. Optional — not on the dashboard today but
 *  handy if the admin panel grows to manage announcements. */
export async function fetchAnnouncements(): Promise<Announcement[]> {
  try {
    const res = await fetch('/api/admin/announcements', { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

/** Authenticate against /api/admin/login. The server compares to the seeded
 *  `admin@faces2026.com` profile in Supabase. */
export async function loginAdmin(passcode: string): Promise<AdminLoginResult> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@faces2026.com', password: passcode }),
  });
  return res.json();
}

/** Delete an event by id. The server removes it from Supabase, local JSON,
 *  and prunes it from every user's `registeredEvents`. */
export async function deleteEvent(eventId: string): Promise<void> {
  const res = await fetch(
    `/api/admin/events?id=${encodeURIComponent(eventId)}`,
    { method: 'DELETE' },
  );
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('UNAUTHORIZED_ADMIN');
    }
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to delete event.');
  }
}

/** Toggle an event's `isLocked` flag (open / closed for new registrations). */
export async function toggleEventLock(
  eventId: string,
  isLocked: boolean,
): Promise<void> {
  const res = await fetch('/api/admin/events', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: eventId, isLocked }),
  });
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('UNAUTHORIZED_ADMIN');
    }
    throw new Error('Failed to update event lock status.');
  }
}

/** Update a student's profile fields. Email is the immutable key. */
export async function updateStudent(
  payload: StudentUpdatePayload,
): Promise<void> {
  const res = await fetch('/api/admin/users', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('UNAUTHORIZED_ADMIN');
    }
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to update student.');
  }
}

/** Permanently delete a student from Supabase + local JSON by email or rollNo. */
export async function deleteStudent(email: string, rollNo?: string): Promise<void> {
  const query = rollNo
    ? `email=${encodeURIComponent(email || '')}&rollNo=${encodeURIComponent(rollNo)}`
    : `email=${encodeURIComponent(email || '')}`;

  const res = await fetch(`/api/admin/users?${query}`, { method: 'DELETE' });
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('UNAUTHORIZED_ADMIN');
    }
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to delete student.');
  }
}