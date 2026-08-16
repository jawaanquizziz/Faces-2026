import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { EventItem, UserSession, TeamItem } from './adminTypes';
import { buildCollapsedTeamRows } from './adminTeamHelper';

/** Export a SINGLE event attendance sheet as a beautifully formatted landscape PDF document. */
export function exportSingleEventPDF(
  event: EventItem,
  users: UserSession[],
  teams: TeamItem[] = [],
): void {
  const registrants = users.filter(u =>
    u.registeredEvents?.includes(event.id),
  );

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const isSolo = event.type === 'solo';

  // --- HEADER BANNER ---
  doc.setFillColor(15, 17, 23); // Dark background header
  doc.rect(0, 0, 297, 26, 'F');

  doc.setTextColor(233, 156, 5); // Gold brand text
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`FACES 2026 — ${event.title.toUpperCase()}`, 14, 10);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  const metaText = `Category: ${event.category.toUpperCase()}  |  Day ${event.day} (${event.date})  |  Venue: ${event.venue}  |  Timing: ${event.time}  |  Total Attendees: ${registrants.length}`;
  doc.text(metaText, 14, 18);

  // --- TABLE COLUMNS & DATA ---
  let headers: string[];
  let tableData: (string | number)[][];

  if (isSolo) {
    headers = [
      'S.No',
      'Student Name',
      'Roll Number',
      'Branch',
      'Phone Number',
      'Email Address',
      'Attendance Check / Sign',
    ];

    let sNo = 1;
    tableData = registrants.map(u => {
      const detail = u.registrationDetails?.[event.id];
      const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
      return [
        sNo++,
        u.fullName,
        u.rollNo,
        u.branch,
        leaderPhone,
        u.email,
        '[   ]  Present',
      ];
    });
  } else {
    headers = [
      'S.No',
      event.category === 'sports' ? 'Branch (Team)' : 'Team / Entry Name',
      'Team Code',
      'Leader (Captain)',
      'Leader Roll No',
      'Branch',
      'Leader Phone',
      'Team Members (Name & Roll No)',
      'Substitutes',
      'Attendance / Sign',
    ];

    let sNo = 1;
    const collapsedTeams = buildCollapsedTeamRows(event.id, registrants, event, teams);
    tableData = collapsedTeams.map(t => {
      const leader = t.leader;
      const detail = t.detail;
      const leaderPhone = detail.phoneNo || leader.phoneNo || 'N/A';
      const teamName = event.category === 'sports' ? (leader.branch || t.teamName) : t.teamName;
      const teamCode = t.teamCode || 'N/A';
      const membersStr = t.members.map(m => `${m.isLeader ? '[Captain] ' : ''}${m.name} (${m.rollNo})`).join(';\n');
      const substitutesStr = event.category === 'sports'
        ? (t.substitutes.length > 0 ? t.substitutes.map(s => `${s.name} (${s.rollNo})`).join(';\n') : 'None')
        : 'N/A';

      return [
        sNo++,
        teamName,
        teamCode,
        leader.fullName,
        leader.rollNo,
        leader.branch,
        leaderPhone,
        membersStr,
        substitutesStr,
        '[   ]  Present',
      ];
    });
  }

  // --- RENDER TABLE WITH AUTOTABLE ---
  autoTable(doc, {
    startY: 28,
    head: [headers],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 35, 48],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'left',
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      overflow: 'linebreak',
      textColor: [20, 20, 20],
      valign: 'middle',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: isSolo
      ? {
          0: { cellWidth: 12, halign: 'center' },
          1: { cellWidth: 45, fontStyle: 'bold' },
          2: { cellWidth: 32, fontStyle: 'bold' },
          3: { cellWidth: 25 },
          4: { cellWidth: 32, fontStyle: 'bold' },
          5: { cellWidth: 60 },
          6: { cellWidth: 35, halign: 'center' },
        }
      : {
          0: { cellWidth: 10, halign: 'center' },
          1: { cellWidth: 28, fontStyle: 'bold' },
          2: { cellWidth: 20 },
          3: { cellWidth: 32, fontStyle: 'bold' },
          4: { cellWidth: 24, fontStyle: 'bold' },
          5: { cellWidth: 18 },
          6: { cellWidth: 26, fontStyle: 'bold' },
          7: { cellWidth: 55 },
          8: { cellWidth: 27 },
          9: { cellWidth: 30, halign: 'center' },
        },
    didDrawPage: data => {
      const totalPages = doc.getNumberOfPages();
      doc.setFontSize(7.5);
      doc.setTextColor(100, 100, 100);
      doc.text(
        `FACES 2026 Official Document — Page ${data.pageNumber} of ${totalPages}`,
        14,
        202,
      );
    },
  });

  const cleanFilename = event.title.replace(/[^a-zA-Z0-9]/g, '_');
  doc.save(`FACES_2026_${cleanFilename}_Attendance.pdf`);
}

/** Export ALL events' attendance sheets into ONE consolidated PDF document. */
export function exportAllEventsPDF(
  events: EventItem[],
  users: UserSession[],
  teams: TeamItem[] = [],
): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  // --- COVER / MASTER INDEX PAGE ---
  doc.setFillColor(15, 17, 23);
  doc.rect(0, 0, 297, 210, 'F');

  doc.setTextColor(233, 156, 5);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('FACES 2026', 20, 30);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('MASTER ALL-EVENTS ATTENDANCE REPORT', 20, 42);

  doc.setFontSize(9);
  doc.setTextColor(180, 185, 200);
  doc.text(
    `Generated on: ${new Date().toLocaleString()}  |  Total Events: ${events.length}  |  Total Registered Students: ${users.length}`,
    20,
    52,
  );

  // Summary Table of Events
  const summaryHeaders = [
    'S.No',
    'Event Title',
    'Category',
    'Day & Date',
    'Venue & Time',
    'Type',
    'Registered Attendees',
  ];

  const summaryData = events.map((event, idx) => {
    const regCount = users.filter(u =>
      u.registeredEvents?.includes(event.id),
    ).length;
    return [
      idx + 1,
      event.title,
      event.category.toUpperCase(),
      `Day ${event.day} (${event.date})`,
      `${event.venue} @ ${event.time}`,
      event.type.toUpperCase(),
      `${regCount} students`,
    ];
  });

  autoTable(doc, {
    startY: 60,
    head: [summaryHeaders],
    body: summaryData,
    theme: 'grid',
    headStyles: {
      fillColor: [233, 156, 5],
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      textColor: [240, 240, 240],
    },
    alternateRowStyles: {
      fillColor: [25, 30, 42],
    },
    bodyStyles: {
      fillColor: [18, 22, 32],
    },
  });

  // --- PAGE PER EVENT ---
  events.forEach(event => {
    const registrants = users.filter(u =>
      u.registeredEvents?.includes(event.id),
    );
    const isSolo = event.type === 'solo';

    doc.addPage();

    // Header banner for event
    doc.setFillColor(15, 17, 23);
    doc.rect(0, 0, 297, 26, 'F');

    doc.setTextColor(233, 156, 5);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(`FACES 2026 — ${event.title.toUpperCase()}`, 14, 10);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    const metaText = `Category: ${event.category.toUpperCase()}  |  Day ${event.day} (${event.date})  |  Venue: ${event.venue}  |  Timing: ${event.time}  |  Total Attendees: ${registrants.length}`;
    doc.text(metaText, 14, 18);

    let headers: string[];
    let tableData: (string | number)[][];

    if (isSolo) {
      headers = [
        'S.No',
        'Student Name',
        'Roll Number',
        'Branch',
        'Phone Number',
        'Email Address',
        'Attendance / Sign',
      ];

      let sNo = 1;
      tableData = registrants.map(u => {
        const detail = u.registrationDetails?.[event.id];
        const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
        return [
          sNo++,
          u.fullName,
          u.rollNo,
          u.branch,
          leaderPhone,
          u.email,
          '[   ]  Present',
        ];
      });
    } else {
      headers = [
        'S.No',
        event.category === 'sports' ? 'Branch (Team)' : 'Team / Entry Name',
        'Team Code',
        'Leader (Captain)',
        'Leader Roll No',
        'Branch',
        'Leader Phone',
        'Team Members (Name & Roll No)',
        'Substitutes',
        'Attendance / Sign',
      ];

      let sNo = 1;
      const collapsedTeams = buildCollapsedTeamRows(event.id, registrants, event, teams);
      tableData = collapsedTeams.map(t => {
        const leader = t.leader;
        const detail = t.detail;
        const leaderPhone = detail.phoneNo || leader.phoneNo || 'N/A';
        const teamName = event.category === 'sports' ? (leader.branch || t.teamName) : t.teamName;
        const teamCode = t.teamCode || 'N/A';
        const membersStr = t.members.map(m => `${m.isLeader ? '[Captain] ' : ''}${m.name} (${m.rollNo})`).join(';\n');
        const substitutesStr = event.category === 'sports'
          ? (t.substitutes.length > 0 ? t.substitutes.map(s => `${s.name} (${s.rollNo})`).join(';\n') : 'None')
          : 'N/A';

        return [
          sNo++,
          teamName,
          teamCode,
          leader.fullName,
          leader.rollNo,
          leader.branch,
          leaderPhone,
          membersStr,
          substitutesStr,
          '[   ]  Present',
        ];
      });
    }

    autoTable(doc, {
      startY: 28,
      head: [headers],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 35, 48],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
      },
      styles: {
        fontSize: 8,
        cellPadding: 2.5,
        overflow: 'linebreak',
        textColor: [20, 20, 20],
        valign: 'middle',
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: isSolo
        ? {
            0: { cellWidth: 12, halign: 'center' },
            1: { cellWidth: 45, fontStyle: 'bold' },
            2: { cellWidth: 32, fontStyle: 'bold' },
            3: { cellWidth: 25 },
            4: { cellWidth: 32, fontStyle: 'bold' },
            5: { cellWidth: 60 },
            6: { cellWidth: 35, halign: 'center' },
          }
        : {
            0: { cellWidth: 10, halign: 'center' },
            1: { cellWidth: 28, fontStyle: 'bold' },
            2: { cellWidth: 20 },
            3: { cellWidth: 32, fontStyle: 'bold' },
            4: { cellWidth: 24, fontStyle: 'bold' },
            5: { cellWidth: 18 },
            6: { cellWidth: 26, fontStyle: 'bold' },
            7: { cellWidth: 55 },
            8: { cellWidth: 27 },
            9: { cellWidth: 30, halign: 'center' },
          },
      didDrawPage: data => {
        const totalPages = doc.getNumberOfPages();
        doc.setFontSize(7.5);
        doc.setTextColor(100, 100, 100);
        doc.text(
          `FACES 2026 Master Attendance Document — Page ${data.pageNumber} of ${totalPages}`,
          14,
          202,
        );
      },
    });
  });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  doc.save(`FACES_2026_All_Events_Attendance_Master_${timestamp}.pdf`);
}
