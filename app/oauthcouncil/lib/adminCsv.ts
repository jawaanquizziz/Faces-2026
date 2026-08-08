// CSV / Excel exports for the admin panel. Pure functions: take data, return
// a downloaded file. All byte-for-byte compatible with the previous exports so
// spreadsheets that already consumed them keep working.

import type { EventItem, UserSession } from './adminTypes';

/** Escape a string for CSV (RFC-4180). */
function csv(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  // Escape double quotes by doubling them.
  return `"${str.replace(/"/g, '""')}"`;
}

/** Trigger a CSV download in the browser. Adds a UTF-8 BOM by default so
 *  Microsoft Excel auto-detects the encoding. */
function downloadCsv(
  filename: string,
  rows: (string | number)[][],
  opts: { bom?: boolean } = {},
): void {
  const { bom = true } = opts;
  const csvContent =
    (bom ? '﻿' : '') + rows.map(r => r.map(csv).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Roster of every registered student. */
export function exportStudentsCSV(users: UserSession[]): void {
  const headers = [
    'Full Name',
    'Roll Number',
    'Branch',
    'Google Email',
    'Password',
    'Phone Number',
    'Registered Events Count',
    'Registered Event IDs',
  ];
  const rows = users.map(u => [
    u.fullName,
    u.rollNo,
    u.branch,
    u.email,
    u.password || '',
    u.phoneNo || '',
    u.registeredEvents?.length || 0,
    (u.registeredEvents || []).join(', '),
  ]);
  downloadCsv(`FACES_2026_Students_Roster_${Date.now()}.csv`, [
    headers,
    ...rows,
  ]);
}

/** Flat CSV of everyone registered for one specific event. */
export function exportEventRegistrationsCSV(
  event: EventItem,
  users: UserSession[],
): void {
  const registrants = users.filter(u =>
    u.registeredEvents?.includes(event.id),
  );

  const headers = [
    'Student Name',
    'Roll Number',
    'Branch',
    'Email',
    'Phone',
    'Team Name',
    'Team Code',
    'Teammates',
  ];

  const rows = registrants.map(u => {
    const detail = u.registrationDetails?.[event.id];
    const teammatesStr =
      detail?.teammates && detail.teammates.length > 0
        ? detail.teammates.map(t => `${t.name} (${t.rollNo})`).join('; ')
        : 'None';
    const teamName = detail?.teamName || 'Solo Registrant';
    const teamCode = detail?.teamCode || 'N/A';
    return [
      u.fullName,
      u.rollNo,
      u.branch,
      u.email,
      detail?.phoneNo || u.phoneNo || '',
      teamName,
      teamCode,
      teammatesStr,
    ];
  });

  downloadCsv(
    `${event.title.replace(/[^a-z0-9]/gi, '_')}_Registrations.csv`,
    [headers, ...rows],
  );
}

/** Rich Excel-friendly CSV for one event. Includes category / day / type
 *  metadata and a serial-number column. UTF-8 BOM included. */
export function exportSingleEventExcel(
  event: EventItem,
  users: UserSession[],
): void {
  const registrants = users.filter(u =>
    u.registeredEvents?.includes(event.id),
  );

  const headers = [
    'S.No',
    'Event Name',
    'Category',
    'Fest Day',
    'Registration Type',
    'Team / Entry Name',
    '5-Digit Team Code',
    'Student Full Name',
    'Roll Number',
    'Branch',
    'Contact Phone',
    'Google Email',
    'Role',
    'Teammates (Name & Roll)',
    'Bench Substitutes',
  ];

  let sNo = 1;
  const rows: (string | number)[][] = [];

  registrants.forEach(u => {
    const detail = u.registrationDetails?.[event.id];
    const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
    const teamName =
      detail?.teamName ||
      (event.type === 'solo' ? 'Solo Entry' : 'Individual');
    const teamCode = detail?.teamCode || 'N/A';
    const teammates = (detail?.teammates || [])
      .map(t => `${t.name} (${t.rollNo})`)
      .join('; ');
    const substitutes = (detail?.substitutes || [])
      .map(s => `${s.name} (${s.rollNo})`)
      .join('; ');
    const isLeader = (detail as { isLeader?: boolean } | undefined)?.isLeader !== false;

    rows.push([
      sNo++,
      event.title,
      event.category.toUpperCase(),
      `Day ${event.day}`,
      event.type.toUpperCase(),
      teamName,
      teamCode,
      u.fullName,
      u.rollNo,
      u.branch,
      leaderPhone,
      u.email,
      isLeader && event.type !== 'solo' ? 'Captain' : 'Member',
      teammates,
      substitutes,
    ]);
  });

  downloadCsv(
    `${event.title.replace(/[^a-zA-Z0-9]/g, '_')}_Registered_Participants_Excel.csv`,
    [headers, ...rows],
  );
}