import * as XLSX from 'xlsx';
import type { EventItem, UserSession, TeamItem } from './adminTypes';
import { buildCollapsedTeamRows } from './adminTeamHelper';

/** Sanitize sheet name for Excel compatibility (max 31 chars, no invalid chars). */
function sanitizeSheetName(name: string, index: number): string {
  const cleaned = name.replace(/[:\\/?*\[\]]/g, '').trim();
  const truncated = cleaned.substring(0, 25);
  return `${index + 1}. ${truncated}`.substring(0, 31);
}

/** Formats teammates array into clean "Name (RollNo)" string. */
export function formatTeammatesString(
  teammates?: { name: string; rollNo: string }[],
): string {
  if (!teammates || teammates.length === 0) return 'None';
  return teammates.map(t => `${t.name} (${t.rollNo})`).join('; ');
}

/** Export a SINGLE event attendance sheet as a rich formatted Excel (.xlsx) workbook. */
export function exportSingleEventExcel(
  event: EventItem,
  users: UserSession[],
  teams: TeamItem[] = [],
): void {
  const registrants = users.filter(u =>
    u.registeredEvents?.includes(event.id),
  );

  const isSolo = event.type === 'solo';
  const wb = XLSX.utils.book_new();

  const titleRows = [
    [`FACES 2026 — ${event.title.toUpperCase()} (OFFICIAL ATTENDANCE ROSTER)`],
    [
      `Category: ${event.category.toUpperCase()} | Day ${event.day} (${event.date}) | Venue: ${event.venue} | Timing: ${event.time} | Total Registrations: ${registrants.length}`,
    ],
    [],
  ];

  const headers = isSolo
    ? [
        'S.No',
        'Student Full Name',
        'Roll Number',
        'Branch',
        'Contact Phone',
        'Google Email',
        'Attendance / Sign',
      ]
    : [
        'S.No',
        event.category === 'sports' ? 'Branch (Team Name)' : 'Team / Entry Name',
        '5-Digit Team Code',
        'Team Leader (Captain)',
        'Leader Roll Number',
        'Leader Branch',
        'Leader Phone Number',
        'Leader Email',
        'Team Members (Name & Roll No)',
        'Bench Substitutes (Name & Roll No)',
        'Attendance / Sign',
      ];

  let sNo = 1;
  const rows: (string | number)[][] = [];

  if (isSolo) {
    registrants.forEach(u => {
      const detail = u.registrationDetails?.[event.id];
      const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
      rows.push([
        sNo++,
        u.fullName,
        u.rollNo,
        u.branch,
        leaderPhone,
        u.email,
        '[   ] Present',
      ]);
    });
  } else {
    const collapsedTeams = buildCollapsedTeamRows(event.id, registrants, event, teams);
    collapsedTeams.forEach(t => {
      const leader = t.leader;
      const detail = t.detail;
      const leaderPhone = detail.phoneNo || leader.phoneNo || 'N/A';
      const teamName = event.category === 'sports' ? (leader.branch || t.teamName) : t.teamName;
      const teamCode = t.teamCode || 'N/A';
      const membersStr = t.members.map(m => `${m.isLeader ? '[Captain] ' : ''}${m.name} (${m.rollNo})`).join('; ');
      const substitutesStr = event.category === 'sports'
        ? (t.substitutes.length > 0 ? t.substitutes.map(s => `${s.name} (${s.rollNo})`).join('; ') : 'None')
        : 'N/A';

      rows.push([
        sNo++,
        teamName,
        teamCode,
        leader.fullName,
        leader.rollNo,
        leader.branch,
        leaderPhone,
        leader.email,
        membersStr,
        substitutesStr,
        '[   ] Present',
      ]);
    });
  }

  const sheetData = [...titleRows, headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(sheetData);

  // Set column widths
  ws['!cols'] = isSolo
    ? [
        { wch: 6 },  // S.No
        { wch: 25 }, // Full Name
        { wch: 16 }, // Roll No
        { wch: 12 }, // Branch
        { wch: 16 }, // Phone
        { wch: 28 }, // Email
        { wch: 18 }, // Attendance
      ]
    : [
        { wch: 6 },  // S.No
        { wch: 22 }, // Team Name
        { wch: 14 }, // Code
        { wch: 25 }, // Leader Name
        { wch: 16 }, // Leader Roll
        { wch: 12 }, // Branch
        { wch: 16 }, // Leader Phone
        { wch: 28 }, // Email
        { wch: 45 }, // Members
        { wch: 30 }, // Substitutes
        { wch: 18 }, // Attendance
      ];

  const sheetName = sanitizeSheetName(event.title, 0);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  const cleanFilename = event.title.replace(/[^a-zA-Z0-9]/g, '_');
  XLSX.writeFile(wb, `FACES_2026_${cleanFilename}_Attendance.xlsx`);
}

/** Export ALL events' attendance data into a SINGLE multi-sheet Excel (.xlsx) workbook. */
export function exportAllEventsExcel(
  events: EventItem[],
  users: UserSession[],
  teams: TeamItem[] = [],
): void {
  const wb = XLSX.utils.book_new();

  // 1. MASTER ROSTER TAB (All events combined)
  const masterTitleRows = [
    ['FACES 2026 — ALL EVENTS MASTER ATTENDANCE ROSTER'],
    [
      `Generated on: ${new Date().toLocaleString()} | Total Events: ${events.length} | Total Registered Students: ${users.length}`,
    ],
    [],
  ];

  const masterHeaders = [
    'S.No',
    'Event Title',
    'Organizing Club',
    'Category',
    'Day',
    'Venue & Time',
    'Team / Entry Name',
    'Team Code',
    'Leader Name (Captain)',
    'Leader Roll Number',
    'Leader Branch',
    'Leader Phone Number',
    'Leader Email',
    'Team Members (Name & Roll No)',
    'Bench Substitutes',
    'Attendance Check',
  ];


  let masterSNo = 1;
  const masterRows: (string | number)[][] = [];

  events.forEach(event => {
    const registrants = users.filter(u =>
      u.registeredEvents?.includes(event.id),
    );

    if (event.type === 'solo') {
      registrants.forEach(u => {
        const detail = u.registrationDetails?.[event.id];
        const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
        masterRows.push([
          masterSNo++,
          event.title,
          event.club || 'Council',
          event.category.toUpperCase(),
          `Day ${event.day} (${event.date})`,
          `${event.venue} @ ${event.time}`,
          'N/A (Solo)',
          'N/A',
          u.fullName,
          u.rollNo,
          u.branch,
          leaderPhone,
          u.email,
          'N/A (Solo)',
          'N/A',
          '[   ] Present',
        ]);
      });
    } else {
      const collapsedTeams = buildCollapsedTeamRows(event.id, registrants, event, teams);
      collapsedTeams.forEach(t => {
        const leader = t.leader;
        const detail = t.detail;
        const leaderPhone = detail.phoneNo || leader.phoneNo || 'N/A';
        const teamName = event.category === 'sports' ? (leader.branch || t.teamName) : t.teamName;
        const teamCode = t.teamCode || 'N/A';
        const membersStr = t.members.map(m => `${m.isLeader ? '[Captain] ' : ''}${m.name} (${m.rollNo})`).join('; ');
        const substitutesStr = event.category === 'sports'
          ? (t.substitutes.length > 0 ? t.substitutes.map(s => `${s.name} (${s.rollNo})`).join('; ') : 'None')
          : 'N/A';

        masterRows.push([
          masterSNo++,
          event.title,
          event.club || 'Council',
          event.category.toUpperCase(),
          `Day ${event.day} (${event.date})`,
          `${event.venue} @ ${event.time}`,
          teamName,
          teamCode,
          leader.fullName,
          leader.rollNo,
          leader.branch,
          leaderPhone,
          leader.email,
          membersStr,
          substitutesStr,
          '[   ] Present',
        ]);
      });
    }

  });

  const masterSheetData = [...masterTitleRows, masterHeaders, ...masterRows];
  const masterWs = XLSX.utils.aoa_to_sheet(masterSheetData);
  masterWs['!cols'] = [
    { wch: 6 },  // S.No
    { wch: 22 }, // Event Title
    { wch: 12 }, // Category
    { wch: 14 }, // Day
    { wch: 24 }, // Venue & Time
    { wch: 20 }, // Team Name
    { wch: 12 }, // Code
    { wch: 22 }, // Leader Name
    { wch: 16 }, // Leader Roll
    { wch: 12 }, // Branch
    { wch: 16 }, // Leader Phone
    { wch: 26 }, // Leader Email
    { wch: 45 }, // Members
    { wch: 30 }, // Substitutes
    { wch: 18 }, // Attendance Check
  ];

  XLSX.utils.book_append_sheet(wb, masterWs, 'ALL_EVENTS_MASTER');

  // 2. INDIVIDUAL EVENT TABS
  events.forEach((event, idx) => {
    const registrants = users.filter(u =>
      u.registeredEvents?.includes(event.id),
    );
    const isSolo = event.type === 'solo';

    const eventTitleRows = [
      [`FACES 2026 — ${event.title.toUpperCase()} (ATTENDANCE SHEET)`],
      [
        `Category: ${event.category.toUpperCase()} | Day ${event.day} (${event.date}) | Venue: ${event.venue} | Timing: ${event.time} | Total Attendees: ${registrants.length}`,
      ],
      [],
    ];

    const eventHeaders = isSolo
      ? [
          'S.No',
          'Student Full Name',
          'Roll Number',
          'Branch',
          'Contact Phone',
          'Google Email',
          'Attendance / Sign',
        ]
      : [
          'S.No',
          event.category === 'sports' ? 'Branch (Team Name)' : 'Team / Entry Name',
          '5-Digit Team Code',
          'Team Leader (Captain)',
          'Leader Roll Number',
          'Leader Branch',
          'Leader Phone Number',
          'Leader Email',
          'Team Members (Name & Roll No)',
          'Bench Substitutes',
          'Attendance / Sign',
        ];

    let sNo = 1;
    const eventRows: (string | number)[][] = [];

    if (isSolo) {
      registrants.forEach(u => {
        const detail = u.registrationDetails?.[event.id];
        const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
        eventRows.push([
          sNo++,
          u.fullName,
          u.rollNo,
          u.branch,
          leaderPhone,
          u.email,
          '[   ] Present',
        ]);
      });
    } else {
      const collapsedTeams = buildCollapsedTeamRows(event.id, registrants, event, teams);
      collapsedTeams.forEach(t => {
        const leader = t.leader;
        const detail = t.detail;
        const leaderPhone = detail.phoneNo || leader.phoneNo || 'N/A';
        const teamName = event.category === 'sports' ? (leader.branch || t.teamName) : t.teamName;
        const teamCode = t.teamCode || 'N/A';
        const membersStr = t.members.map(m => `${m.isLeader ? '[Captain] ' : ''}${m.name} (${m.rollNo})`).join('; ');
        const substitutesStr = event.category === 'sports'
          ? (t.substitutes.length > 0 ? t.substitutes.map(s => `${s.name} (${s.rollNo})`).join('; ') : 'None')
          : 'N/A';

        eventRows.push([
          sNo++,
          teamName,
          teamCode,
          leader.fullName,
          leader.rollNo,
          leader.branch,
          leaderPhone,
          leader.email,
          membersStr,
          substitutesStr,
          '[   ] Present',
        ]);
      });
    }

    const eventSheetData = [...eventTitleRows, eventHeaders, ...eventRows];
    const eventWs = XLSX.utils.aoa_to_sheet(eventSheetData);

    eventWs['!cols'] = isSolo
      ? [
          { wch: 6 },
          { wch: 25 },
          { wch: 16 },
          { wch: 12 },
          { wch: 16 },
          { wch: 28 },
          { wch: 18 },
        ]
      : [
          { wch: 6 },
          { wch: 22 },
          { wch: 14 },
          { wch: 25 },
          { wch: 16 },
          { wch: 12 },
          { wch: 16 },
          { wch: 28 },
          { wch: 45 },
          { wch: 30 },
          { wch: 18 },
        ];

    const tabName = sanitizeSheetName(event.title, idx);
    XLSX.utils.book_append_sheet(wb, eventWs, tabName);
  });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  XLSX.writeFile(wb, `FACES_2026_All_Events_Attendance_Master_${timestamp}.xlsx`);
}
