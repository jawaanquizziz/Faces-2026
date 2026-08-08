'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { EventItem, UserSession, TeamItem } from '../../../../lib/mockDb';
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
  PrinterIcon
} from '../../../../components/Icons';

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

  useEffect(() => {
    async function fetchData() {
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
    }

    if (eventId) {
      fetchData();
    }
  }, [eventId]);

  const exportCSV = () => {
    if (!event) return;
    const registrants = users.filter(u => u.registeredEvents?.includes(event.id));

    const headers = ['S.No', 'Event Title', 'Team Name', '5-Digit Team Code', 'Student Name', 'Roll Number', 'Branch', 'Leader Phone Number', 'Email', 'Role', 'Teammates List'];
    let sNo = 1;
    const rows: string[][] = [];

    registrants.forEach(u => {
      const detail = u.registrationDetails?.[event.id];
      const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
      const teamName = detail?.teamName || 'Solo Entry';
      const teamCode = detail?.teamCode || 'N/A';
      const teammates = (detail?.teammates || []).map(t => `${t.name} (${t.rollNo})`).join('; ');
      const isLeader = (detail as any)?.isLeader !== false;

      rows.push([
        String(sNo++),
        `"${event.title.replace(/"/g, '""')}"`,
        `"${teamName.replace(/"/g, '""')}"`,
        `"${teamCode}"`,
        `"${u.fullName.replace(/"/g, '""')}"`,
        `"${u.rollNo.replace(/"/g, '""')}"`,
        `"${u.branch.replace(/"/g, '""')}"`,
        `"${leaderPhone}"`,
        `"${u.email}"`,
        `"${isLeader ? 'Leader/Captain' : 'Member'}"`,
        `"${teammates.replace(/"/g, '""')}"`
      ]);
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${event.title.replace(/[^a-zA-Z0-9]/g, '_')}_Participants_Excel.csv`);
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

  const registrants = users.filter(u => u.registeredEvents?.includes(event.id));
  const filteredRegistrants = registrants.filter(u => {
    const detail = u.registrationDetails?.[event.id];
    const q = searchQuery.toLowerCase().trim();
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

  return (
    <div className="min-h-screen bg-[#050608] text-white selection:bg-brand-gold selection:text-black p-4 sm:p-8">
      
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
              onClick={exportCSV}
              className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2 admin-focus"
            >
              <DownloadIcon className="w-4 h-4" />
              <span>Export Participants (Excel)</span>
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

          <div className="admin-card rounded-2xl p-5 space-y-1 shadow-xl">
            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Gross Revenue Generated</span>
            <div className="text-2xl font-black text-emerald-400 font-outfit">
              ₹{((event.price || 150) * event.registeredCount).toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-zinc-400 font-medium">Est. 80% Club / 20% Central Split</p>
          </div>
        </div>

        {/* SEARCH BAR & DATA TABLE CONTAINER */}
        <div className="bg-[#101218] border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl p-6 space-y-6">
          
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search student, roll number, team name, 5-digit team code, phone, branch..."
              className="bg-[#07080a] border border-zinc-700/80 rounded-2xl px-5 py-3 text-xs text-white placeholder-zinc-500 admin-focus flex-1 max-w-lg font-medium"
            />

            <span className="text-xs text-zinc-300 font-bold">
              Showing <span className="text-white font-black">{filteredRegistrants.length}</span> of {registrants.length} attendees
            </span>
          </div>

          {/* ATTENDEE DATA TABLE */}
          <div className="bg-[#07080a] border border-zinc-800 rounded-2xl overflow-hidden shadow-inner">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#14151b] border-b border-zinc-800 text-zinc-300 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Team Name & Code</th>
                    <th className="p-4">Leader / Student</th>
                    <th className="p-4">Roll Number</th>
                    <th className="p-4">Branch</th>
                    <th className="p-4">Leader Phone</th>
                    <th className="p-4">Email Address</th>
                    <th className="p-4">Teammates & Substitutes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 font-sans">
                  {filteredRegistrants.map(u => {
                    const detail = u.registrationDetails?.[event.id];
                    const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
                    const teammates = detail?.teammates || [];
                    const teamCode = detail?.teamCode;
                    const isLeader = (detail as any)?.isLeader !== false;

                    return (
                      <tr key={u.email} className="hover:bg-zinc-900/60 transition-colors">
                        
                        {/* Team Name & 5-Digit Code */}
                        <td className="p-4 font-bold text-white">
                          {detail?.teamName ? (
                            <div>
                              <span className="text-white font-black text-sm block">{detail.teamName}</span>
                              {teamCode && (
                                <span className="inline-flex items-center gap-1 mt-1 bg-amber-500/10 border border-brand-gold/40 text-brand-gold font-mono text-[11px] font-black px-2 py-0.5 rounded-md tracking-wider">
                                  <span>CODE: {teamCode}</span>
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-zinc-400 italic text-xs">Solo Registration</span>
                          )}
                        </td>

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

                        {/* Team Leader Phone Number */}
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

                        {/* Teammates List & Substitutes */}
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

                      </tr>
                    );
                  })}

                  {filteredRegistrants.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-10 text-center text-zinc-400 font-medium">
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
  );
}
