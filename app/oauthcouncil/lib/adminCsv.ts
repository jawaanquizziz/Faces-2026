import type { EventItem, UserSession } from './adminTypes';
export {
  exportSingleEventExcel,
  exportAllEventsExcel,
} from './adminExcelExport';
export { exportSingleEventPDF, exportAllEventsPDF } from './adminPdfExport';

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

  const isSolo = event.type === 'solo';

  const titleRows: (string | number)[][] = [
    [`FACES 2026 — ${event.title} (OFFICIAL ATTENDANCE ROSTER)`],
    [`Category: ${event.category.toUpperCase()} | Day ${event.day} (${event.date}) | Venue: ${event.venue} | Timing: ${event.time} | Total Attendees: ${registrants.length}`],
    [],
  ];

  const headers = isSolo
    ? ['S.No', 'Student Name', 'Roll Number', 'Branch', 'Email', 'Phone', 'Attendance Check']
    : [
        'S.No',
        'Student Name',
        'Roll Number',
        'Branch',
        'Email',
        'Phone',
        event.category === 'sports' ? 'Branch (Team Name)' : 'Team Name',
        'Team Code',
        'Teammates',
        'Attendance Check',
      ];

  let sNo = 1;
  const rows = registrants.map(u => {
    const detail = u.registrationDetails?.[event.id];
    const phone = detail?.phoneNo || u.phoneNo || '';

    if (isSolo) {
      return [sNo++, u.fullName, u.rollNo, u.branch, u.email, phone, '[   ] Present'];
    }

    const teammatesStr =
      detail?.teammates && detail.teammates.length > 0
        ? detail.teammates.map(t => `${t.name} (${t.rollNo})`).join('; ')
        : 'None';
    const teamName = event.category === 'sports' ? (u.branch || detail?.teamName || 'N/A') : (detail?.teamName || 'N/A');
    const teamCode = detail?.teamCode || 'N/A';
    return [
      sNo++,
      u.fullName,
      u.rollNo,
      u.branch,
      u.email,
      phone,
      teamName,
      teamCode,
      teammatesStr,
      '[   ] Present',
    ];
  });

  downloadCsv(
    `${event.title.replace(/[^a-z0-9]/gi, '_')}_Registrations.csv`,
    [...titleRows, headers, ...rows],
  );
}