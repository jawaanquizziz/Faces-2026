'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { EventItem, UserSession, TeamItem, Teammate } from '../../../../lib/mockDb';
import {
  BuildingLibraryIcon,
  DownloadIcon,
  MapPinIcon,
  ClockIcon,
  CalendarIcon,
  PhoneIcon,
  UsersIcon,
  LockClosedIcon,
  LockOpenIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  PrinterIcon,
  PencilIcon
} from '../../../../components/Icons';
import AdminEventModal from '../../../../components/AdminEventModal';
import AdminTeamRosterModal from '../../../../components/AdminTeamRosterModal';
import { exportSingleEventExcel, exportSingleEventPDF } from '../../../lib/adminCsv';

/** A row in the sports team/duo collapsed view: one row per team.
 *  - `leader` is the user who created the team registration.
 *  - `members` is the leader followed by their invited teammates.
 *  - `substitutes` is the bench list from the leader's registration detail. */
interface CollapsedTeamRow {
  teamKey: string;
  teamName: string;
  teamCode?: string;
  leader: UserSession;
  detail: NonNullable<NonNullable<UserSession['registrationDetails']>[string]>;
  members: { name: string; rollNo: string; isLeader: boolean }[];
  substitutes: Teammate[];
}

/** Whether this event should collapse its roster into one row per team. */
/** Whether this event should collapse its roster into one row per team. */
function shouldCollapseTeams(event: EventItem): boolean {
  return event.type === 'team' || event.type === 'duo';
}

/** Build one row per team from the flat list of registrants and explicit teams table. */
function buildCollapsedTeams(
  eventId: string,
  registrants: UserSession[],
  event?: EventItem | null,
  teams: TeamItem[] = [],
): CollapsedTeamRow[] {
  const map = new Map<string, CollapsedTeamRow>();

  // 1. Process explicit teams table records
  const eventTeams = teams.filter(t => t.eventId === eventId);
  eventTeams.forEach(t => {
    const key = t.teamCode;
    const leaderUser = registrants.find(
      u => u.email.toLowerCase() === t.leaderEmail?.toLowerCase() ||
           u.rollNo?.toUpperCase() === (t.members?.[0]?.rollNo || '').toUpperCase()
    );

    const members = (t.members || []).map((m: any, idx: number) => ({
      name: m.name || m.fullName || m.email || 'Member',
      rollNo: m.rollNo || 'N/A',
      isLeader: idx === 0,
    }));

    const dummyLeader: UserSession = leaderUser || {
      fullName: t.members?.[0]?.name || t.leaderEmail || 'Team Leader',
      rollNo: t.members?.[0]?.rollNo || 'LEADER',
      branch: 'GENERAL',
      email: t.leaderEmail || '',
      phoneNo: t.leaderPhone || '',
      registeredEvents: [eventId],
      registrationDetails: {
        [eventId]: {
          teamName: t.teamName,
          teamCode: t.teamCode,
          phoneNo: t.leaderPhone || '',
          status: 'confirmed',
          paymentStatus: t.paymentStatus || 'pending_members',
          teammates: t.members?.slice(1) || [],
          substitutes: t.substitutes || []
        }
      }
    };

    const detail = leaderUser?.registrationDetails?.[eventId] || {
      phoneNo: t.leaderPhone || '',
      teamName: t.teamName,
      teamCode: t.teamCode,
      status: 'confirmed',
      paymentStatus: t.paymentStatus || 'pending_members',
      teammates: t.members?.slice(1) || [],
      substitutes: t.substitutes || []
    };

    map.set(key, {
      teamKey: key,
      teamName: t.teamName,
      teamCode: t.teamCode,
      leader: dummyLeader,
      detail: detail as any,
      members,
      substitutes: t.substitutes || [],
    });
  });

  // 2. Process registrant profiles to catch any team not in explicit teams table
  registrants.forEach(u => {
    const detail = u.registrationDetails?.[eventId];
    if (!detail) return;

    const code = detail.teamCode?.trim();
    const key = code && code.length > 0 ? code : `__nocode__:${u.email}`;

    if (!map.has(key)) {
      const teammates = detail.teammates ?? [];
      const teamNameVal = event?.category === 'sports'
        ? (u.branch ? `${u.branch}` : (detail.teamName || 'Unnamed Team'))
        : (detail.teamName ?? 'Unnamed Team');

      map.set(key, {
        teamKey: key,
        teamName: teamNameVal,
        teamCode: code || undefined,
        leader: u,
        detail,
        members: [
          { name: u.fullName, rollNo: u.rollNo, isLeader: true },
          ...teammates.map(t => ({
            name: t.name,
            rollNo: t.rollNo,
            isLeader: false,
          })),
        ],
        substitutes: detail.substitutes ?? [],
      });
    } else {
      const existing = map.get(key)!;
      const alreadyMember = existing.members.some(
        m => m.rollNo?.toUpperCase() === u.rollNo.toUpperCase() ||
             m.name.toLowerCase() === u.fullName.toLowerCase()
      );
      if (!alreadyMember) {
        existing.members.push({ name: u.fullName, rollNo: u.rollNo, isLeader: false });
      }
    }
  });

  return Array.from(map.values());
}

export default function DedicatedEventParticipantsPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params?.id as string;

  const [event, setEvent] = useState<EventItem | null>(null);
  const [users, setUsers] = useState<UserSession[]>([]);
  const [teams, setTeams] = useState<TeamItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isEditingEvent, setIsEditingEvent] = useState(false);
  const [rosterLeaderUser, setRosterLeaderUser] = useState<UserSession | null>(null);

  const registrants = useMemo(
    () =>
      event ? users.filter(u => u.registeredEvents?.includes(event.id)) : [],
    [users, event],
  );

  const collapseTeams = event ? shouldCollapseTeams(event) : false;

  const collapsedTeams = useMemo(
    () => (event ? buildCollapsedTeams(event.id, registrants, event, teams) : []),
    [event, registrants, teams],
  );

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/events');
      if (!res.ok) throw new Error('Failed to load event details.');
      const data = await res.json();
      
      const foundEvent = (data.events || []).find((e: EventItem) => e.id === eventId);
      setEvent(foundEvent || null);
      setUsers(data.users || []);
      setTeams(data.teams || []);
    } catch (err: any) {
      setError(err.message || 'An error occurred loading participants.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (eventId) {
      fetchData();
    }
  }, [eventId]);

  const exportCSV = () => {
    if (!event) return;
    const registrants = users.filter(u => u.registeredEvents?.includes(event.id));

    const isSolo = event.type === 'solo';
    const collapseTeams = shouldCollapseTeams(event);

    const totalAttendees = collapseTeams
      ? buildCollapsedTeams(event.id, registrants, event, teams).reduce(
          (n, t) => n + t.members.length,
          0,
        )
      : registrants.length;

    const metaRows: string[][] = [
      [`"FACES 2026 — ${event.title.replace(/"/g, '""')} (OFFICIAL ATTENDANCE ROSTER)"`],
      [`"Category: ${event.category.toUpperCase()} | Day ${event.day} (${event.date}) | Venue: ${event.venue} | Timing: ${event.time} | Total Attendees: ${totalAttendees}"`],
      []
    ];

    let headers: string[];
    let dataRows: string[][];
    let sNo = 1;

    if (isSolo) {
      headers = ['S.No', 'Student Name', 'Roll Number', 'Branch', 'Phone Number', 'Email Address', 'Attendance Check'];
      dataRows = registrants.map(u => {
        const detail = u.registrationDetails?.[event.id];
        const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
        return [
          String(sNo++),
          `"${u.fullName.replace(/"/g, '""')}"`,
          `"${u.rollNo.replace(/"/g, '""')}"`,
          `"${u.branch.replace(/"/g, '""')}"`,
          `"${leaderPhone}"`,
          `"${u.email}"`,
          `"[   ] Present"`,
        ];
      });
    } else if (collapseTeams) {
      headers = [
        'S.No',
        event.category === 'sports' ? 'Branch (Team Name)' : 'Team Name & Code',
        'Team Leader',
        'Leader Roll Number',
        'Leader Branch',
        'Leader Phone',
        'Leader Email',
        'Members (Leader First, Then Teammates)',
        'Bench Substitutes',
        'Attendance Check',
      ];
      dataRows = buildCollapsedTeams(event.id, registrants, event, teams).map(t => {
        const leader = t.leader;
        const leaderDetail = t.detail;
        const leaderPhone = leaderDetail.phoneNo || leader.phoneNo || 'N/A';
        const codeStr = t.teamCode ? ` (CODE: ${t.teamCode})` : '';
        const teamNameDisplay = event.category === 'sports' ? (leader.branch || t.teamName) : t.teamName;
        const membersStr = t.members
          .map(m => `${m.isLeader ? 'Leader — ' : ''}${m.name} (${m.rollNo})`)
          .join('; ');
        const subsStr = t.substitutes.length > 0
          ? t.substitutes.map(s => `${s.name} (${s.rollNo})`).join('; ')
          : 'None';
        return [
          String(sNo++),
          `"${(teamNameDisplay + codeStr).replace(/"/g, '""')}"`,
          `"${leader.fullName.replace(/"/g, '""')}"`,
          `"${leader.rollNo.replace(/"/g, '""')}"`,
          `"${leader.branch.replace(/"/g, '""')}"`,
          `"${leaderPhone}"`,
          `"${leader.email}"`,
          `"${membersStr.replace(/"/g, '""')}"`,
          `"${subsStr.replace(/"/g, '""')}"`,
          `"[   ] Present"`,
        ];
      });
    } else {
      headers = ['S.No', 'Team Name & Code', 'Student Name', 'Roll Number', 'Branch', 'Phone Number', 'Email Address', 'Teammates List', 'Attendance Check'];
      dataRows = registrants.map(u => {
        const detail = u.registrationDetails?.[event.id];
        const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
        const teamName = event.category === 'sports' ? (u.branch || detail?.teamName || 'N/A') : (detail?.teamName || 'N/A');
        const teamCode = detail?.teamCode ? ` (CODE: ${detail.teamCode})` : '';
        const teammates = (detail?.teammates || []).map(t => `${t.name} (${t.rollNo})`).join('; ');

        return [
          String(sNo++),
          `"${(teamName + teamCode).replace(/"/g, '""')}"`,
          `"${u.fullName.replace(/"/g, '""')}"`,
          `"${u.rollNo.replace(/"/g, '""')}"`,
          `"${u.branch.replace(/"/g, '""')}"`,
          `"${leaderPhone}"`,
          `"${u.email}"`,
          `"${teammates.replace(/"/g, '""')}"`,
          `"[   ] Present"`,
        ];
      });
    }

    const allLines = [
      ...metaRows.map(r => r.join(',')),
      headers.join(','),
      ...dataRows.map(r => r.join(','))
    ];

    const csvContent = '\uFEFF' + allLines.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${event.title.replace(/[^a-zA-Z0-9]/g, '_')}_Attendance_Excel.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07080a] text-white flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest">Loading Event Participants...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-[#07080a] text-white flex items-center justify-center p-6">
        <div className="bg-[#121318] border border-zinc-800 rounded-3xl p-8 max-w-md text-center space-y-4 shadow-2xl">
          <h2 className="text-xl font-black uppercase text-red-400">Event Not Found</h2>
          <p className="text-xs text-zinc-400">{error || 'The requested event ID could not be resolved.'}</p>
          <button
            onClick={() => router.push('/oauthcouncil')}
            className="px-6 py-2.5 bg-amber-500 text-black font-black text-xs uppercase tracking-wider rounded-xl hover:bg-amber-400 transition-colors"
          >
            ← Back to Council Console
          </button>
        </div>
      </div>
    );
  }

  const q = searchQuery.toLowerCase().trim();

  const filteredRegistrants = registrants.filter(u => {
    const detail = u.registrationDetails?.[event.id];
    if (!q) return true;

    return (
      u.fullName.toLowerCase().includes(q) ||
      u.rollNo.toLowerCase().includes(q) ||
      u.branch.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (detail?.phoneNo || u.phoneNo || '').includes(q) ||
      (detail?.teamName || '').toLowerCase().includes(q) ||
      (detail?.teamCode || '').includes(q)
    );
  });

  const filteredCollapsedTeams = collapseTeams
    ? collapsedTeams.filter(t => {
        if (!q) return true;
        const leader = t.leader;
        const haystack = [
          t.teamName,
          t.teamCode ?? '',
          leader.fullName,
          leader.rollNo,
          leader.branch,
          leader.email,
          leader.phoneNo ?? '',
          t.detail.phoneNo ?? '',
          ...t.members.map(m => `${m.name} ${m.rollNo}`),
          ...t.substitutes.map(s => `${s.name} ${s.rollNo}`),
        ]
          .join('   ')
          .toLowerCase();
        return haystack.includes(q);
      })
    : [];

  return (
    <>
      {/* WEB DASHBOARD UI (HIDDEN WHEN PRINTING) */}
      <div className="print:hidden min-h-screen bg-[#050608] text-white selection:bg-brand-gold selection:text-black p-4 sm:p-8">
        
        {/* MASTER TOP HEADER */}
        <div className="max-w-7xl mx-auto space-y-6">
          
          <div className="admin-card rounded-3xl p-6 shadow-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border border-zinc-700/60">
            
            <div className="space-y-2">
              <button
                onClick={() => router.push('/oauthcouncil')}
                className="text-xs font-bold text-amber-400 hover:text-amber-300 uppercase tracking-wider flex items-center gap-1.5 transition-colors admin-focus rounded-lg px-2 py-1 bg-amber-500/10 border border-amber-500/20"
              >
                <span>← Back to Council Console</span>
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight font-outfit">
                  {event.title}
                </h1>
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                  event.category === 'sports'
                    ? 'badge-emerald'
                    : 'badge-gold'
                }`}>
                  {event.category}
                </span>
                {event.isLocked && (
                  <span className="badge-rose text-xs font-black uppercase px-3 py-1 rounded-full flex items-center gap-1">
                    <LockClosedIcon className="w-3.5 h-3.5" />
                    <span>Locked</span>
                  </span>
                )}
              </div>

              <p className="text-xs text-zinc-300 font-medium flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1"><MapPinIcon className="w-3.5 h-3.5 text-brand-gold" /> {event.venue}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><ClockIcon className="w-3.5 h-3.5 text-brand-gold" /> {event.time}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><CalendarIcon className="w-3.5 h-3.5 text-brand-gold" /> Day {event.day} ({event.date})</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 no-print">
              <button
                onClick={() => setIsEditingEvent(true)}
                className="px-5 py-3 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2 admin-focus"
              >
                <PencilIcon className="w-4 h-4" />
                <span>Edit Event Details</span>
              </button>

              <button
                onClick={() => exportSingleEventExcel(event, users)}
                className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2 admin-focus"
              >
                <DownloadIcon className="w-4 h-4" />
                <span>Export Excel (.xlsx)</span>
              </button>

              <button
                onClick={() => exportSingleEventPDF(event, users)}
                className="px-5 py-3 bg-sky-500 hover:bg-sky-400 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2 admin-focus"
              >
                <DownloadIcon className="w-4 h-4" />
                <span>Download PDF</span>
              </button>

              <button
                onClick={() => window.print()}
                className="px-5 py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center gap-2 admin-focus"
              >
                <PrinterIcon className="w-4 h-4 text-amber-400" />
                <span>Print List</span>
              </button>
            </div>

          </div>

          {/* SUMMARY STATS ROW */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="admin-card rounded-2xl p-5 space-y-1 shadow-xl">
              <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Capacity Status</span>
              <div className="text-2xl font-black text-brand-gold font-outfit">
                {event.registeredCount} / {event.maxParticipants} <span className="text-xs text-zinc-300 font-normal font-sans">{event.type === 'solo' ? 'Participants' : 'Teams'}</span>
              </div>
              <p className="text-[11px] text-zinc-400 font-medium">
                {event.type === 'solo' ? 'Individual entries' : `Each team permits ${event.maxTeamSize || 5} main players`}
              </p>
            </div>

            <div className="admin-card rounded-2xl p-5 space-y-1 shadow-xl">
              <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Total Individual Registrants</span>
              <div className="text-2xl font-black text-white font-outfit">
                {registrants.length} <span className="text-xs text-zinc-300 font-normal font-sans">Students</span>
              </div>
              <p className="text-[11px] text-zinc-400 font-medium">Verified Registered Students</p>
            </div>
          </div>

          {/* SEARCH BAR & DATA TABLE CONTAINER */}
          <div className="bg-[#101218] border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl p-6 space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={collapseTeams ? "Search team, branch, roll number, leader, members..." : event.type === 'solo' ? "Search student, roll number, phone, branch..." : "Search student, roll number, team name, 5-digit team code, phone, branch..."}
                className="bg-[#07080a] border border-zinc-700/80 rounded-2xl px-5 py-3 text-xs text-white placeholder-zinc-500 admin-focus flex-1 max-w-lg font-medium"
              />

              <span className="text-xs text-zinc-300 font-bold">
                Showing <span className="text-white font-black">{collapseTeams ? filteredCollapsedTeams.length : filteredRegistrants.length}</span> of {collapseTeams ? collapsedTeams.length : registrants.length} {collapseTeams ? 'teams' : 'attendees'}
              </span>
            </div>

            {/* ATTENDEE / TEAM DATA TABLE */}
            <div className="bg-[#07080a] border border-zinc-800 rounded-2xl overflow-hidden shadow-inner">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#14151b] border-b border-zinc-800 text-zinc-300 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-4 w-12 text-center">S.No</th>
                      {collapseTeams ? (
                        <>
                          <th className="p-4">{event.category === 'sports' ? 'Branch (Team Name)' : 'Team Name & Code'}</th>
                          <th className="p-4">Team Leader (Captain)</th>
                          <th className="p-4">Roll Number</th>
                          <th className="p-4">Branch</th>
                          <th className="p-4">Leader Phone</th>
                          <th className="p-4">Email Address</th>
                          <th className="p-4">Team Members</th>
                          <th className="p-4">Bench Substitutes</th>
                          <th className="p-4 text-right">Roster Control</th>
                        </>
                      ) : (
                        <>
                          {event.type !== 'solo' && <th className="p-4">Team Name & Code</th>}
                          <th className="p-4">{event.type === 'solo' ? 'Student Name' : 'Leader / Student'}</th>
                          <th className="p-4">Roll Number</th>
                          <th className="p-4">Branch</th>
                          <th className="p-4">{event.type === 'solo' ? 'Phone Number' : 'Leader Phone'}</th>
                          <th className="p-4">Email Address</th>
                          {event.type !== 'solo' && <th className="p-4">Teammates & Substitutes</th>}
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 font-sans">
                    {collapseTeams ? (
                      filteredCollapsedTeams.map((team, index) => {
                        const leader = team.leader;
                        const detail = team.detail;
                        const leaderPhone = detail.phoneNo || leader.phoneNo || 'N/A';
                        const mainMembers = team.members.filter(m => !m.isLeader);

                        return (
                          <tr key={team.teamKey} className="hover:bg-zinc-900/60 transition-colors">
                            <td className="p-4 font-mono font-bold text-zinc-400 text-center">
                              {index + 1}
                            </td>

                            {/* Team Name / Branch */}
                            <td className="p-4 font-bold text-white">
                              <div>
                                <span className="text-white font-black text-sm block">
                                  {event.category === 'sports' ? (leader.branch || team.teamName) : team.teamName}
                                </span>
                                {team.teamCode && (
                                  <span className="inline-flex items-center gap-1 mt-1 bg-amber-500/10 border border-brand-gold/40 text-brand-gold font-mono text-[11px] font-black px-2 py-0.5 rounded-md tracking-wider">
                                    <span>CODE: {team.teamCode}</span>
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Team Leader */}
                            <td className="p-4 font-black text-white text-sm">
                              {leader.fullName}
                              <span className="ml-2 text-[9px] badge-gold px-2 py-0.5 rounded-full uppercase font-mono font-bold">
                                Captain
                              </span>
                            </td>

                            {/* Roll Number */}
                            <td className="p-4 font-black text-amber-400 font-mono text-sm uppercase">
                              {leader.rollNo}
                            </td>

                            {/* Branch */}
                            <td className="p-4 font-bold text-zinc-300 uppercase">
                              {leader.branch}
                            </td>

                            {/* Leader Phone */}
                            <td className="p-4 font-black text-emerald-400 font-mono text-xs select-all">
                              <span className="flex items-center gap-1.5">
                                <PhoneIcon className="w-3.5 h-3.5 text-emerald-400" />
                                <span>{leaderPhone}</span>
                              </span>
                            </td>

                            {/* Email */}
                            <td className="p-4 text-zinc-300 font-mono text-[11px]">
                              {leader.email}
                            </td>

                            {/* Main Team Members */}
                            <td className="p-4 text-zinc-300">
                              {mainMembers.length > 0 ? (
                                <ul className="space-y-1 text-xs">
                                  {mainMembers.map((m, idx) => (
                                    <li key={idx} className="bg-black/40 border border-zinc-800 p-1.5 rounded-lg text-zinc-200 font-medium flex justify-between gap-2">
                                      <span>{m.name}</span>
                                      <span className="font-mono text-amber-400 font-bold">({m.rollNo})</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <span className="text-zinc-400 italic text-[11px] block">No Teammates</span>
                              )}
                            </td>

                            {/* Bench Substitutes */}
                            <td className="p-4 text-zinc-300">
                              {team.substitutes && team.substitutes.length > 0 ? (
                                <ul className="space-y-1 text-xs">
                                  {team.substitutes.map((sub, idx) => (
                                    <li key={idx} className="bg-emerald-950/20 border border-emerald-900/40 p-1.5 rounded-lg text-emerald-300 font-medium flex justify-between gap-2">
                                      <span>{sub.name}</span>
                                      <span className="font-mono text-emerald-400 font-bold">({sub.rollNo})</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <span className="text-zinc-400 italic text-[11px] block">No Substitutes</span>
                              )}
                            </td>

                            {/* Admin Action: Manage Roster */}
                            <td className="p-4 text-right">
                              <button
                                type="button"
                                onClick={() => setRosterLeaderUser(leader)}
                                className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold rounded-xl transition-colors uppercase tracking-wider flex items-center gap-1 ml-auto"
                              >
                                <span>+ Manage Roster</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      filteredRegistrants.map((u, index) => {
                        const detail = u.registrationDetails?.[event.id];
                        const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
                        const teammates = detail?.teammates || [];
                        const teamCode = detail?.teamCode;
                        const isLeader = (detail as any)?.isLeader !== false;

                        return (
                          <tr key={u.email} className="hover:bg-zinc-900/60 transition-colors">
                            
                            {/* Serial Number */}
                            <td className="p-4 font-mono font-bold text-zinc-400 text-center">
                              {index + 1}
                            </td>

                            {/* Team Name & 5-Digit Code (Team/Duo only) */}
                            {event.type !== 'solo' && (
                              <td className="p-4 font-bold text-white">
                                {detail?.teamName ? (
                                  <div>
                                    <span className="text-white font-black text-sm block">
                                      {event.category === 'sports' ? (u.branch || detail.teamName) : detail.teamName}
                                    </span>
                                    {teamCode && (
                                      <span className="inline-flex items-center gap-1 mt-1 bg-amber-500/10 border border-brand-gold/40 text-brand-gold font-mono text-[11px] font-black px-2 py-0.5 rounded-md tracking-wider">
                                        <span>CODE: {teamCode}</span>
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-zinc-400 italic text-xs">N/A</span>
                                )}
                              </td>
                            )}

                            {/* Leader / Student */}
                            <td className="p-4 font-black text-white text-sm">
                              {u.fullName}
                              {isLeader && event.type !== 'solo' && (
                                <span className="ml-2 text-[9px] badge-gold px-2 py-0.5 rounded-full uppercase font-mono font-bold">
                                  Captain
                                </span>
                              )}
                            </td>

                            {/* Roll Number */}
                            <td className="p-4 font-black text-amber-400 font-mono text-sm uppercase">
                              {u.rollNo}
                            </td>

                            {/* Branch */}
                            <td className="p-4 font-bold text-zinc-300 uppercase">
                              {u.branch}
                            </td>

                            {/* Phone Number */}
                            <td className="p-4 font-black text-emerald-400 font-mono text-xs select-all">
                              <span className="flex items-center gap-1.5">
                                <PhoneIcon className="w-3.5 h-3.5 text-emerald-400" />
                                <span>{leaderPhone}</span>
                              </span>
                            </td>

                            {/* Email */}
                            <td className="p-4 text-zinc-300 font-mono text-[11px]">
                              {u.email}
                            </td>

                            {/* Teammates List & Substitutes (Team/Duo only) */}
                            {event.type !== 'solo' && (
                              <td className="p-4 text-zinc-300 space-y-2">
                                {teammates.length > 0 ? (
                                  <ul className="space-y-1 text-xs">
                                    {teammates.map((tm, idx) => (
                                      <li key={idx} className="bg-black/40 border border-zinc-800 p-1.5 rounded-lg text-zinc-200 font-medium flex justify-between gap-2">
                                        <span>{tm.name}</span>
                                        <span className="font-mono text-amber-400 font-bold">({tm.rollNo})</span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <span className="text-zinc-400 italic text-[11px] block">No Main Teammates</span>
                                )}

                                {detail?.substitutes && detail.substitutes.length > 0 && (
                                  <div className="pt-1.5 border-t border-zinc-800/80 space-y-1">
                                    <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider block font-mono">
                                      Bench Substitutes ({detail.substitutes.length})
                                    </span>
                                    <ul className="space-y-1 text-[11px]">
                                      {detail.substitutes.map((sub, idx) => (
                                        <li key={idx} className="bg-emerald-950/20 border border-emerald-900/40 p-1 rounded-lg text-emerald-300 font-medium flex justify-between gap-2">
                                          <span>{sub.name}</span>
                                          <span className="font-mono text-emerald-400 font-bold">({sub.rollNo})</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </td>
                            )}

                          </tr>
                        );
                      })
                    )}

                    {((collapseTeams && filteredCollapsedTeams.length === 0) || (!collapseTeams && filteredRegistrants.length === 0)) && (
                      <tr>
                        <td colSpan={collapseTeams ? 9 : event.type === 'solo' ? 5 : 7} className="p-10 text-center text-zinc-400 font-medium">
                          No attendee records matching your search query.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* PRINT-ONLY CLEAN ATTENDANCE SHEET */}
      <div className="hidden print:block text-black bg-white p-6 font-sans">
        <div className="border-b-2 border-black pb-4 mb-4 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-black uppercase text-black tracking-tight">{event.title}</h1>
            <p className="text-xs font-bold text-gray-800 uppercase mt-1">
              FACES 2026 OFFICIAL EVENT ATTENDANCE SHEET — {event.category.toUpperCase()}
            </p>
          </div>
          <div className="text-right text-xs text-black font-semibold space-y-0.5">
            <p><strong>Venue:</strong> {event.venue}</p>
            <p><strong>Timing:</strong> {event.time} (Day {event.day})</p>
            <p><strong>Total Attendees:</strong> {registrants.length}</p>
          </div>
        </div>

        <table className="w-full text-left text-xs border-collapse border border-black">
          <thead>
            <tr className="bg-gray-200 text-black font-bold uppercase border-b-2 border-black">
              <th className="border border-black p-2 text-center w-12">S.No</th>
              {collapseTeams ? (
                <>
                  <th className="border border-black p-2">{event.category === 'sports' ? 'Branch (Team Name)' : 'Team Name & Code'}</th>
                  <th className="border border-black p-2">Team Leader (Captain)</th>
                  <th className="border border-black p-2">Roll Number</th>
                  <th className="border border-black p-2">Branch</th>
                  <th className="border border-black p-2">Phone Number</th>
                  <th className="border border-black p-2">Team Members</th>
                  <th className="border border-black p-2">Bench Substitutes</th>
                  <th className="border border-black p-2 text-center w-28">Attendance / Sign</th>
                </>
              ) : (
                <>
                  {event.type !== 'solo' && <th className="border border-black p-2">Team Name & Code</th>}
                  <th className="border border-black p-2">{event.type === 'solo' ? 'Student Name' : 'Leader / Student'}</th>
                  <th className="border border-black p-2">Roll Number</th>
                  <th className="border border-black p-2">Branch</th>
                  <th className="border border-black p-2">Phone Number</th>
                  <th className="border border-black p-2 text-center w-36">Attendance / Sign</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {collapseTeams ? (
              filteredCollapsedTeams.map((team, index) => {
                const leader = team.leader;
                const detail = team.detail;
                const phone = detail.phoneNo || leader.phoneNo || 'N/A';
                const teamNameStr = event.category === 'sports' ? (leader.branch || team.teamName) : team.teamName;
                const membersStr = team.members.map(m => `${m.name} (${m.rollNo})`).join('; ');
                const subsStr = team.substitutes.length > 0 ? team.substitutes.map(s => `${s.name} (${s.rollNo})`).join('; ') : 'None';

                return (
                  <tr key={team.teamKey} className="border-b border-black text-black">
                    <td className="border border-black p-2 text-center font-bold">{index + 1}</td>
                    <td className="border border-black p-2 font-bold">
                      {teamNameStr} {team.teamCode ? `(CODE: ${team.teamCode})` : ''}
                    </td>
                    <td className="border border-black p-2 font-bold text-sm">{leader.fullName} (Captain)</td>
                    <td className="border border-black p-2 font-mono font-bold">{leader.rollNo}</td>
                    <td className="border border-black p-2 uppercase font-semibold">{leader.branch}</td>
                    <td className="border border-black p-2 font-mono">{phone}</td>
                    <td className="border border-black p-2 text-xs">{membersStr}</td>
                    <td className="border border-black p-2 text-xs">{subsStr}</td>
                    <td className="border border-black p-2 text-center font-mono text-xs">
                      [ &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; ]
                    </td>
                  </tr>
                );
              })
            ) : (
              registrants.map((u, index) => {
                const detail = u.registrationDetails?.[event.id];
                const phone = detail?.phoneNo || u.phoneNo || 'N/A';
                const teamName = event.category === 'sports' ? (u.branch || detail?.teamName) : detail?.teamName;
                const teamCode = detail?.teamCode;

                return (
                  <tr key={u.email} className="border-b border-black text-black">
                    <td className="border border-black p-2 text-center font-bold">{index + 1}</td>
                    {event.type !== 'solo' && (
                      <td className="border border-black p-2 font-bold">
                        {teamName || 'N/A'} {teamCode ? `(CODE: ${teamCode})` : ''}
                      </td>
                    )}
                    <td className="border border-black p-2 font-bold text-sm">{u.fullName}</td>
                    <td className="border border-black p-2 font-mono font-bold">{u.rollNo}</td>
                    <td className="border border-black p-2 uppercase font-semibold">{u.branch}</td>
                    <td className="border border-black p-2 font-mono">{phone}</td>
                    <td className="border border-black p-2 text-center font-mono text-xs">
                      [ &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; ]
                    </td>
                  </tr>
                );
              })
            )}
            {registrants.length === 0 && (
              <tr>
                <td colSpan={collapseTeams ? 9 : event.type === 'solo' ? 6 : 7} className="p-8 text-center text-gray-500 font-bold border border-black">
                  No registered participants for this event yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AdminEventModal
        isOpen={isEditingEvent}
        eventToEdit={event}
        onClose={() => setIsEditingEvent(false)}
        onSuccess={() => {
          setIsEditingEvent(false);
          fetchData();
        }}
      />

      {rosterLeaderUser && (
        <AdminTeamRosterModal
          isOpen={!!rosterLeaderUser}
          event={event}
          leaderUser={rosterLeaderUser}
          onClose={() => setRosterLeaderUser(null)}
          onSuccess={() => {
            setRosterLeaderUser(null);
            fetchData();
          }}
        />
      )}
    </>
  );
}
