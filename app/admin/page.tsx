'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { EventItem, UserSession } from '../lib/mockDb';
import AdminEventModal from '../components/AdminEventModal';
import LiveMobilePreview from '../components/LiveMobilePreview';

export default function AdminPage() {
  const router = useRouter();
  
  // Auth state
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Data states
  const [events, setEvents] = useState<EventItem[]>([]);
  const [users, setUsers] = useState<UserSession[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Live Mobile Preview Sync Key
  const [previewRefreshKey, setPreviewRefreshKey] = useState<number>(Date.now());
  const [showMobilePreviewPanel, setShowMobilePreviewPanel] = useState<boolean>(true);

  // Active Tab: 'events' | 'students' | 'registrations'
  const [activeTab, setActiveTab] = useState<'events' | 'students' | 'registrations'>('events');

  // Event Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

  // Filters for Events tab
  const [eventSearch, setEventSearch] = useState('');
  const [eventCategoryFilter, setEventCategoryFilter] = useState<'all' | 'sports' | 'cultural'>('all');
  const [eventDayFilter, setEventDayFilter] = useState<number>(0);

  // Filters for Students tab
  const [studentSearch, setStudentSearch] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  // Filter for Event Registrations tab
  const [selectedEventId, setSelectedEventId] = useState<string>('');

  useEffect(() => {
    const savedAdmin = sessionStorage.getItem('faces_admin');
    if (savedAdmin === 'true') {
      setIsAdminAuthenticated(true);
      fetchAdminData();
    }
  }, []);

  const fetchAdminData = async () => {
    setLoadingData(true);
    try {
      const [eventsRes, usersRes] = await Promise.all([
        fetch('/api/events'),
        fetch('/api/admin/users')
      ]);

      if (eventsRes.ok) {
        const eventsData = await eventsRes.json();
        setEvents(eventsData);
        if (eventsData.length > 0 && !selectedEventId) {
          setSelectedEventId(eventsData[0].id);
        }
      }
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }

      // Trigger live preview refresh
      setPreviewRefreshKey(Date.now());
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode === 'FACES2026ADMIN' || passcode === 'admin123') {
      sessionStorage.setItem('faces_admin', 'true');
      setIsAdminAuthenticated(true);
      fetchAdminData();
    } else {
      setAuthError('Invalid Admin Passcode. Try: FACES2026ADMIN');
    }
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem('faces_admin');
    setIsAdminAuthenticated(false);
  };

  // Event CRUD actions
  const handleOpenAddEvent = () => {
    setEditingEvent(null);
    setIsModalOpen(true);
  };

  const handleOpenEditEvent = (event: EventItem) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const handleDeleteEvent = async (eventId: string, eventTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${eventTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/events?id=${eventId}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'Failed to delete event.');
        return;
      }

      fetchAdminData();
    } catch (err) {
      console.error(err);
      alert('Error deleting event.');
    }
  };

  // CSV Export functions
  const exportStudentsCSV = () => {
    const headers = ['Full Name', 'Roll Number', 'Branch', 'Google Email', 'Password', 'Phone Number', 'Registered Events Count', 'Registered Event IDs'];
    const rows = users.map(u => [
      `"${u.fullName}"`,
      `"${u.rollNo}"`,
      `"${u.branch}"`,
      `"${u.email}"`,
      `"${u.password || ''}"`,
      `"${u.phoneNo || ''}"`,
      u.registeredEvents?.length || 0,
      `"${(u.registeredEvents || []).join(', ')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FACES_2026_Students_Passwords_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportEventRegistrationsCSV = () => {
    const selectedEv = events.find(e => e.id === selectedEventId);
    if (!selectedEv) return;

    const registrants = users.filter(u => u.registeredEvents?.includes(selectedEv.id));
    const headers = ['Student Name', 'Roll Number', 'Branch', 'Email', 'Phone', 'Teammates'];

    const rows = registrants.map(u => {
      const detail = u.registrationDetails?.[selectedEv.id];
      const teammatesStr = detail?.teammates ? detail.teammates.map(t => `${t.name} (${t.rollNo})`).join('; ') : 'None';

      return [
        `"${u.fullName}"`,
        `"${u.rollNo}"`,
        `"${u.branch}"`,
        `"${u.email}"`,
        `"${detail?.phoneNo || u.phoneNo || ''}"`,
        `"${teammatesStr}"`
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${selectedEv.title.replace(/[^a-z0-9]/gi, '_')}_Registrations.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Toggle Password visibility for student row
  const togglePasswordVisibility = (email: string) => {
    setVisiblePasswords(prev => ({
      ...prev,
      [email]: !prev[email]
    }));
  };

  // Filtered Events
  const filteredEvents = events.filter(e => {
    const matchesCategory = eventCategoryFilter === 'all' || e.category === eventCategoryFilter;
    const matchesDay = eventDayFilter === 0 || e.day === eventDayFilter;
    const matchesSearch = !eventSearch ? true : 
      e.title.toLowerCase().includes(eventSearch.toLowerCase()) ||
      e.venue.toLowerCase().includes(eventSearch.toLowerCase());

    return matchesCategory && matchesDay && matchesSearch;
  });

  // Filtered Students
  const filteredStudents = users.filter(u => {
    if (!studentSearch) return true;
    const q = studentSearch.toLowerCase();
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.rollNo.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.branch.toLowerCase().includes(q)
    );
  });

  // Total calculations
  const totalStudents = users.length;
  const totalEventRegistrations = users.reduce((acc, u) => acc + (u.registeredEvents?.length || 0), 0);
  const sportsCount = events.filter(e => e.category === 'sports').length;
  const culturalCount = events.filter(e => e.category === 'cultural').length;

  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4 font-sans relative overflow-hidden">
        <div className="w-full max-w-md bg-[#121318] border border-zinc-800 rounded-3xl p-8 space-y-6 shadow-2xl z-10">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-black text-white uppercase tracking-tight">
              ADMIN PORTAL
            </h1>
            <p className="text-xs text-zinc-400 font-medium">
              FACES 2026 Festival Management Console
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-red-950/60 border border-red-900 rounded-xl text-red-400 text-xs font-bold text-center">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-5">
            <div>
              <label className="text-xs text-zinc-400 font-bold uppercase tracking-wider block mb-2">
                Enter Admin Passcode
              </label>
              <input
                type="password"
                value={passcode}
                onChange={e => setPasscode(e.target.value)}
                placeholder="Passcode (Default: FACES2026ADMIN)"
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-brand-gold"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-brand-gold hover:bg-brand-gold-dark text-black font-black uppercase text-xs tracking-widest rounded-xl transition-all shadow-lg active:scale-98"
            >
              Authenticate & Unlock Console
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              onClick={() => router.push('/')}
              className="text-xs text-zinc-500 hover:text-white transition-colors"
            >
              ← Back to Main App
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07080a] text-white font-sans flex flex-col selection:bg-brand-gold selection:text-black">
      
      {/* Top Header Bar */}
      <header className="bg-[#121318] border-b border-zinc-800 px-6 py-4 sticky top-0 z-30 shadow-md">
        <div className="max-w-[1700px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase">
              FACES 2026 <span className="text-brand-gold">ADMIN CONSOLE</span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowMobilePreviewPanel(!showMobilePreviewPanel)}
              className={`px-3 py-2 border rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                showMobilePreviewPanel
                  ? 'bg-brand-gold text-black border-brand-gold font-black'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              <span>📱 Live Phone Preview</span>
              <span className="text-[10px]">{showMobilePreviewPanel ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() => router.push('/')}
              className="px-4 py-2 bg-zinc-900 border border-zinc-800 text-xs font-bold text-zinc-300 hover:text-white rounded-xl transition-all hidden sm:block"
            >
              View User App
            </button>

            <button
              onClick={handleAdminLogout}
              className="px-4 py-2 bg-gradient-to-r from-red-950/80 via-red-900/60 to-red-950/80 hover:from-red-900/90 hover:to-red-800/90 border border-red-800/80 hover:border-red-500/80 text-xs font-black uppercase tracking-wider text-red-400 hover:text-white rounded-xl transition-all shadow-[0_4px_12px_rgba(239,68,68,0.2)] flex items-center gap-1.5 active:scale-95"
            >
              <span>🚪 Logout Admin</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container - Split View with Live Mobile Device Panel */}
      <main className="flex-1 max-w-[1700px] w-full mx-auto p-4 sm:p-6 space-y-6">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-5 space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Total Students</span>
            <div className="text-3xl font-black text-white">{totalStudents}</div>
          </div>

          <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-5 space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Event Registrations</span>
            <div className="text-3xl font-black text-brand-gold">{totalEventRegistrations}</div>
          </div>

          <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-5 space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Sports Events</span>
            <div className="text-3xl font-black text-emerald-400">{sportsCount}</div>
          </div>

          <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-5 space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Cultural Events</span>
            <div className="text-3xl font-black text-amber-400">{culturalCount}</div>
          </div>
        </div>

        {/* Tab Selector Navigation Bar */}
        <div className="flex border-b border-zinc-800 overflow-x-auto gap-2 text-xs font-black uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('events')}
            className={`py-3 px-5 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'events'
                ? 'border-brand-gold text-brand-gold bg-zinc-900/50'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            ⚡ Events Management ({events.length})
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`py-3 px-5 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'students'
                ? 'border-brand-gold text-brand-gold bg-zinc-900/50'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            👥 Registered Students & Passwords ({users.length})
          </button>

          <button
            onClick={() => setActiveTab('registrations')}
            className={`py-3 px-5 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'registrations'
                ? 'border-brand-gold text-brand-gold bg-zinc-900/50'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            📋 Event Registrations Breakdown
          </button>
        </div>

        {/* Split Screen Layout: Admin Console (Left) & Live Mobile Phone Preview (Right) */}
        <div className={`grid grid-cols-1 ${showMobilePreviewPanel ? 'xl:grid-cols-3' : 'grid-cols-1'} gap-6 items-start`}>
          
          {/* LEFT: Admin Console Control Panel */}
          <div className={`${showMobilePreviewPanel ? 'xl:col-span-2' : 'col-span-1'} space-y-4`}>
            
            {/* TAB 1: EVENTS MANAGEMENT */}
            {activeTab === 'events' && (
              <div className="space-y-4">
                
                {/* Action Bar */}
                <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center bg-[#121318] p-4 rounded-2xl border border-zinc-800">
                  
                  {/* Search & Filters */}
                  <div className="flex flex-wrap gap-2 flex-1">
                    <input
                      type="text"
                      value={eventSearch}
                      onChange={e => setEventSearch(e.target.value)}
                      placeholder="Search event title or venue..."
                      className="bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-brand-gold"
                    />

                    <select
                      value={eventCategoryFilter}
                      onChange={e => setEventCategoryFilter(e.target.value as any)}
                      className="bg-[#07080a] border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      <option value="all">All Categories</option>
                      <option value="sports">Sports</option>
                      <option value="cultural">Cultural</option>
                    </select>

                    <select
                      value={eventDayFilter}
                      onChange={e => setEventDayFilter(Number(e.target.value))}
                      className="bg-[#07080a] border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      <option value={0}>All Days</option>
                      <option value={1}>Day 1 (Aug 19)</option>
                      <option value={2}>Day 2 (Aug 20)</option>
                      <option value={3}>Day 3 (Aug 21)</option>
                    </select>
                  </div>

                  {/* Add New Event Button */}
                  <button
                    onClick={handleOpenAddEvent}
                    className="px-5 py-2.5 bg-brand-gold hover:bg-brand-gold-dark text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 whitespace-nowrap"
                  >
                    + Add New Event
                  </button>

                </div>

                {/* Events Grid Table */}
                <div className="bg-[#121318] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#181920] border-b border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider">
                        <tr>
                          <th className="p-4">Event Title</th>
                          <th className="p-4">Category</th>
                          <th className="p-4">Price (₹)</th>
                          <th className="p-4">Day / Date</th>
                          <th className="p-4">Time & Venue</th>
                          <th className="p-4">Slots</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60">
                        {filteredEvents.map(event => (
                          <tr key={event.id} className="hover:bg-zinc-900/50 transition-colors">
                            <td className="p-4 font-black text-white text-sm">
                              {event.title}
                              <span className="block text-[10px] text-zinc-500 font-medium capitalize mt-0.5">
                                {event.type} event
                              </span>
                            </td>
                            <td className="p-4">
                              <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase ${
                                event.category === 'sports'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              }`}>
                                {event.category}
                              </span>
                            </td>
                            <td className="p-4 font-black text-brand-gold">
                              ₹{event.price ?? 150}
                            </td>
                            <td className="p-4 text-zinc-300 font-medium">
                              Day {event.day}
                              <span className="block text-[10px] text-zinc-500">{event.date}</span>
                            </td>
                            <td className="p-4 text-zinc-300">
                              <div className="font-bold text-white">{event.venue}</div>
                              <div className="text-[10px] text-zinc-400">{event.time}</div>
                            </td>
                            <td className="p-4 font-bold text-zinc-200">
                              {event.registeredCount} / {event.maxParticipants}
                            </td>
                            <td className="p-4 text-right space-x-2">
                              <button
                                onClick={() => handleOpenEditEvent(event)}
                                className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteEvent(event.id, event.title)}
                                className="px-3 py-1.5 bg-red-950/60 hover:bg-red-900 text-red-400 font-bold rounded-lg transition-colors border border-red-900/50"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}

                        {filteredEvents.length === 0 && (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-zinc-500 font-medium">
                              No events match the selected criteria.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: REGISTERED STUDENTS & PASSWORDS */}
            {activeTab === 'students' && (
              <div className="space-y-4">
                
                {/* Header & Export Bar */}
                <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center bg-[#121318] p-4 rounded-2xl border border-zinc-800">
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={e => setStudentSearch(e.target.value)}
                    placeholder="Search student by name, roll no, email, or branch..."
                    className="bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-brand-gold flex-1 max-w-md"
                  />

                  <button
                    onClick={exportStudentsCSV}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
                  >
                    <span>📥 Export All Students + Passwords to CSV</span>
                  </button>
                </div>

                {/* Students Table with Password Eye Toggle */}
                <div className="bg-[#121318] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#181920] border-b border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider">
                        <tr>
                          <th className="p-4">Student Name</th>
                          <th className="p-4">Roll No</th>
                          <th className="p-4">Branch</th>
                          <th className="p-4">Google Email</th>
                          <th className="p-4">User Password</th>
                          <th className="p-4">Events Registered</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60">
                        {filteredStudents.map(student => {
                          const isPwdVisible = !!visiblePasswords[student.email];

                          return (
                            <tr key={student.email} className="hover:bg-zinc-900/50 transition-colors">
                              <td className="p-4 font-black text-white text-sm">{student.fullName}</td>
                              <td className="p-4 font-bold text-zinc-300 uppercase">{student.rollNo}</td>
                              <td className="p-4 text-zinc-400 font-bold uppercase">{student.branch}</td>
                              <td className="p-4 text-zinc-300 font-mono">{student.email}</td>
                              
                              {/* Password Cell with Show/Hide Eye Toggle */}
                              <td className="p-4">
                                <div className="flex items-center gap-2 font-mono">
                                  <span className="text-amber-400 font-bold select-all bg-black/40 px-2 py-1 rounded border border-zinc-800">
                                    {isPwdVisible ? (student.password || 'N/A') : '••••••••'}
                                  </span>
                                  <button
                                    onClick={() => togglePasswordVisibility(student.email)}
                                    className="p-1 rounded text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 text-[10px]"
                                    title={isPwdVisible ? 'Hide Password' : 'Show Password'}
                                  >
                                    {isPwdVisible ? '👁️ Hide' : '👁️ Show'}
                                  </button>
                                </div>
                              </td>

                              <td className="p-4 font-bold text-brand-gold">
                                {student.registeredEvents?.length || 0} events
                              </td>
                            </tr>
                          );
                        })}

                        {filteredStudents.length === 0 && (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-zinc-500 font-medium">
                              No students registered yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 3: EVENT REGISTRATIONS BREAKDOWN */}
            {activeTab === 'registrations' && (
              <div className="space-y-4">
                
                {/* Event Selector & Export Bar */}
                <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center bg-[#121318] p-4 rounded-2xl border border-zinc-800">
                  <div className="flex items-center gap-3 flex-1 max-w-md">
                    <label className="text-xs text-zinc-400 font-bold uppercase whitespace-nowrap">Select Event:</label>
                    <select
                      value={selectedEventId}
                      onChange={e => setSelectedEventId(e.target.value)}
                      className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white font-bold"
                    >
                      {events.map(ev => (
                        <option key={ev.id} value={ev.id}>
                          [{ev.category.toUpperCase()}] {ev.title} ({ev.registeredCount}/{ev.maxParticipants})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={exportEventRegistrationsCSV}
                    className="px-5 py-2.5 bg-brand-gold hover:bg-brand-gold-dark text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
                  >
                    <span>📥 Export Selected Event CSV</span>
                  </button>
                </div>

                {/* Selected Event Registrants Table */}
                {selectedEventId && (
                  <div className="bg-[#121318] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl p-4 space-y-4">
                    
                    {(() => {
                      const ev = events.find(e => e.id === selectedEventId);
                      if (!ev) return null;
                      const registrants = users.filter(u => u.registeredEvents?.includes(ev.id));

                      return (
                        <>
                          <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                            <div>
                              <h3 className="text-lg font-black text-white">{ev.title}</h3>
                              <p className="text-xs text-zinc-400">{ev.venue} • {ev.time} • Day {ev.day}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-sm font-black text-brand-gold">{registrants.length}</span>
                              <span className="text-xs text-zinc-500"> / {ev.maxParticipants} Registered</span>
                            </div>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-[#181920] border-b border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider">
                                <tr>
                                  <th className="p-3">Student Name</th>
                                  <th className="p-3">Roll No</th>
                                  <th className="p-3">Branch</th>
                                  <th className="p-3">Email</th>
                                  <th className="p-3">Phone</th>
                                  <th className="p-3">Teammates</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-zinc-800/60">
                                {registrants.map(u => {
                                  const detail = u.registrationDetails?.[ev.id];

                                  return (
                                    <tr key={u.email} className="hover:bg-zinc-900/50">
                                      <td className="p-3 font-bold text-white">{u.fullName}</td>
                                      <td className="p-3 text-zinc-300 uppercase">{u.rollNo}</td>
                                      <td className="p-3 text-zinc-400 uppercase">{u.branch}</td>
                                      <td className="p-3 text-zinc-300 font-mono">{u.email}</td>
                                      <td className="p-3 text-amber-400 font-mono">{detail?.phoneNo || u.phoneNo || 'N/A'}</td>
                                      <td className="p-3 text-zinc-300">
                                        {detail?.teammates && detail.teammates.length > 0 ? (
                                          <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                                            {detail.teammates.map((tm, idx) => (
                                              <li key={idx}>
                                                <span className="font-bold text-white">{tm.name}</span> ({tm.rollNo})
                                              </li>
                                            ))}
                                          </ul>
                                        ) : (
                                          <span className="text-zinc-500 italic">None (Solo)</span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}

                                {registrants.length === 0 && (
                                  <tr>
                                    <td colSpan={6} className="p-8 text-center text-zinc-500 font-medium">
                                      No registrations recorded for this event yet.
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </>
                      );
                    })()}

                  </div>
                )}

              </div>
            )}

          </div>

          {/* RIGHT: Live Mobile Phone Viewport Preview */}
          {showMobilePreviewPanel && (
            <div className="col-span-1 flex justify-center sticky top-28 pt-2 z-10">
              <LiveMobilePreview refreshKey={previewRefreshKey} />
            </div>
          )}

        </div>

      </main>

      {/* Admin Event Modal (Create / Edit) */}
      <AdminEventModal
        isOpen={isModalOpen}
        eventToEdit={editingEvent}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchAdminData()}
      />

    </div>
  );
}
