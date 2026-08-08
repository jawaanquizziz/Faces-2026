'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { EventItem, UserSession } from '../lib/mockDb';
import AdminEventModal from '../components/AdminEventModal';
import LiveMobilePreview from '../components/LiveMobilePreview';
import { 
  SportsIcon, 
  CulturalIcon, 
  DramaMasksIcon, 
  UsersIcon, 
  UserIcon, 
  LockClosedIcon, 
  LockOpenIcon, 
  TrashIcon, 
  CreditCardIcon, 
  DownloadIcon, 
  PlusIcon, 
  BuildingLibraryIcon, 
  EyeIcon, 
  EyeSlashIcon, 
  PencilIcon, 
  LogOutIcon, 
  MapPinIcon, 
  ClockIcon, 
  CalendarIcon, 
  PhoneIcon, 
  SparklesIcon 
} from '../components/Icons';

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

  // Active Tab: 'events' | 'clubs' | 'students' | 'registrations'
  const [activeTab, setActiveTab] = useState<'events' | 'clubs' | 'students' | 'registrations'>('events');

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

  // Event Registrants Deep Dive Modal State
  const [selectedEventForRegistrants, setSelectedEventForRegistrants] = useState<EventItem | null>(null);

  // Student Profile Edit Modal State
  const [selectedStudentForEdit, setSelectedStudentForEdit] = useState<UserSession | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editRollNo, setEditRollNo] = useState('');
  const [editBranch, setEditBranch] = useState('');
  const [editPhoneNo, setEditPhoneNo] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [savingStudent, setSavingStudent] = useState(false);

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

  // Toggle Event Lock (Registrations Open / Locked)
  const handleToggleEventLock = async (event: EventItem) => {
    try {
      const updatedStatus = !event.isLocked;
      const res = await fetch('/api/admin/events', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: event.id, isLocked: updatedStatus })
      });
      if (res.ok) {
        fetchAdminData();
      } else {
        alert('Failed to update event lock status');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating event lock status');
    }
  };

  // Student Profile Editing Handlers
  const handleOpenEditStudent = (user: UserSession) => {
    setSelectedStudentForEdit(user);
    setEditFullName(user.fullName || '');
    setEditRollNo(user.rollNo || '');
    setEditBranch(user.branch || '');
    setEditPhoneNo(user.phoneNo || '');
    setEditPassword(user.password || '');
  };

  const handleSaveStudentEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForEdit) return;

    try {
      setSavingStudent(true);
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: selectedStudentForEdit.email,
          fullName: editFullName,
          rollNo: editRollNo,
          branch: editBranch,
          phoneNo: editPhoneNo,
          password: editPassword
        })
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'Failed to update student details');
      } else {
        setSelectedStudentForEdit(null);
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
      alert('Error updating student profile');
    } finally {
      setSavingStudent(false);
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
  const totalRevenue = events.reduce((sum, e) => sum + ((e.price || 0) * (e.registeredCount || 0)), 0);
  const sportsCount = events.filter(e => e.category === 'sports').length;
  const culturalCount = events.filter(e => e.category === 'cultural').length;

  // Club Revenue Data Calculations
  const clubsList = [
    {
      id: 'sports',
      name: 'Sports Club',
      icon: <SportsIcon className="w-5 h-5 text-emerald-400" />,
      category: 'Sports Domain',
      events: events.filter(e => e.category === 'sports'),
    },
    {
      id: 'music',
      name: 'Music & Bands Club',
      icon: <CulturalIcon className="w-5 h-5 text-purple-400" />,
      category: 'Cultural Domain',
      events: events.filter(e => e.category === 'cultural' && (e.title.toLowerCase().includes('singing') || e.title.toLowerCase().includes('band') || e.title.toLowerCase().includes('voice') || e.title.toLowerCase().includes('instrumental'))),
    },
    {
      id: 'dance',
      name: 'Dance & Vogue Club',
      icon: <SparklesIcon className="w-5 h-5 text-pink-400" />,
      category: 'Cultural Domain',
      events: events.filter(e => e.category === 'cultural' && (e.title.toLowerCase().includes('dance') || e.title.toLowerCase().includes('fashion') || e.title.toLowerCase().includes('vogue'))),
    },
    {
      id: 'dramatics',
      name: 'Dramatics & Stage Club',
      icon: <DramaMasksIcon className="w-5 h-5 text-amber-400" />,
      category: 'Cultural Domain',
      events: events.filter(e => e.category === 'cultural' && (e.title.toLowerCase().includes('natak') || e.title.toLowerCase().includes('standup') || e.title.toLowerCase().includes('film') || e.title.toLowerCase().includes('street'))),
    },
    {
      id: 'esports',
      name: 'Esports & Gaming Club',
      icon: <SparklesIcon className="w-5 h-5 text-cyan-400" />,
      category: 'Tech / Gaming',
      events: events.filter(e => e.title.toLowerCase().includes('bgmi') || e.title.toLowerCase().includes('fifa') || e.title.toLowerCase().includes('valorant') || e.title.toLowerCase().includes('rocket') || e.title.toLowerCase().includes('chess')),
    },
    {
      id: 'finearts',
      name: 'Fine Arts & Media Club',
      icon: <BuildingLibraryIcon className="w-5 h-5 text-blue-400" />,
      category: 'Creative Domain',
      events: events.filter(e => e.category === 'cultural' && (e.title.toLowerCase().includes('art') || e.title.toLowerCase().includes('paint') || e.title.toLowerCase().includes('photo') || e.title.toLowerCase().includes('graffiti'))),
    }
  ];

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
              <span>Live Phone Preview</span>
              <span className="text-[10px] bg-black/30 px-1.5 py-0.5 rounded font-mono">{showMobilePreviewPanel ? 'ON' : 'OFF'}</span>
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
              <LogOutIcon className="w-3.5 h-3.5" />
              <span>Logout Admin</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container - Split View with Live Mobile Device Panel */}
      <main className="flex-1 max-w-[1700px] w-full mx-auto p-4 sm:p-6 space-y-6">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-5 space-y-1.5 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Total Students</span>
              <span className="text-xs text-blue-400 font-bold bg-blue-950/60 px-2 py-0.5 rounded-full border border-blue-900/60 flex items-center gap-1">
                <UsersIcon className="w-3 h-3" />
                <span>Registered</span>
              </span>
            </div>
            <div className="text-3xl font-black text-white">{totalStudents}</div>
            <p className="text-[11px] text-zinc-500">Student accounts created</p>
          </div>

          <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-5 space-y-1.5 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Event Registrations</span>
              <span className="text-xs text-brand-gold font-bold bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-900/60 flex items-center gap-1">
                <CalendarIcon className="w-3 h-3" />
                <span>Active</span>
              </span>
            </div>
            <div className="text-3xl font-black text-brand-gold">{totalEventRegistrations}</div>
            <p className="text-[11px] text-zinc-500">Total slots reserved</p>
          </div>

          <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-5 space-y-1.5 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Revenue Collection</span>
              <span className="text-[10px] font-black text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800/80 flex items-center gap-1">
                <CreditCardIcon className="w-3 h-3" />
                <span>Razorpay</span>
              </span>
            </div>
            <div className="text-3xl font-black text-emerald-400">₹{totalRevenue.toLocaleString('en-IN')}</div>
            <p className="text-[11px] text-zinc-500">Total gross collection in ₹</p>
          </div>

          <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-5 space-y-1.5 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Active Events</span>
              <span className="text-xs text-purple-400 font-bold bg-purple-950/60 px-2 py-0.5 rounded-full border border-purple-900/60 flex items-center gap-1">
                <SparklesIcon className="w-3 h-3" />
                <span>Live</span>
              </span>
            </div>
            <div className="text-3xl font-black text-purple-300">{events.length}</div>
            <p className="text-[11px] text-zinc-500">{sportsCount} Sports • {culturalCount} Cultural</p>
          </div>
        </div>

        {/* Tab Selector Navigation Bar */}
        <div className="flex border-b border-zinc-800 overflow-x-auto gap-2 text-xs font-black uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('events')}
            className={`py-3 px-5 border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'events'
                ? 'border-brand-gold text-brand-gold bg-zinc-900/50'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            <span>Events Management</span>
            <span className="bg-zinc-800 px-2 py-0.5 rounded-full text-[10px] text-zinc-300">{events.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('clubs')}
            className={`py-3 px-5 border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'clubs'
                ? 'border-brand-gold text-brand-gold bg-zinc-900/50'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <CreditCardIcon className="w-4 h-4 text-emerald-400" />
            <span>Clubs & Revenue Split (Razorpay)</span>
            <span className="bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">₹{totalRevenue.toLocaleString('en-IN')}</span>
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`py-3 px-5 border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'students'
                ? 'border-brand-gold text-brand-gold bg-zinc-900/50'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <UsersIcon className="w-4 h-4" />
            <span>Registered Students & Passwords</span>
            <span className="bg-zinc-800 px-2 py-0.5 rounded-full text-[10px] text-zinc-300">{users.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('registrations')}
            className={`py-3 px-5 border-b-2 transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'registrations'
                ? 'border-brand-gold text-brand-gold bg-zinc-900/50'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Registrations Breakdown</span>
          </button>
        </div>

        {/* Split Screen Layout: Admin Console (Left) & Live Mobile Phone Preview (Right) */}
        <div className={`grid grid-cols-1 ${showMobilePreviewPanel ? 'xl:grid-cols-3' : 'grid-cols-1'} gap-6 items-start`}>
          
          {/* LEFT: Admin Console Control Panel */}
          <div className={`${showMobilePreviewPanel ? 'xl:col-span-2' : 'col-span-1'} space-y-4`}>
            
            {/* TAB 1: EVENTS MANAGEMENT */}
            {activeTab === 'events' && (
              <div className="space-y-4">
                
                {/* Action Bar & Controls */}
                <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center bg-[#121318] p-4 rounded-2xl border border-zinc-800">
                  
                  {/* Search & Filters */}
                  <div className="flex flex-wrap gap-2 flex-1 items-center">
                    <input
                      type="text"
                      value={eventSearch}
                      onChange={e => setEventSearch(e.target.value)}
                      placeholder="Search event title or venue..."
                      className="bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-brand-gold min-w-[200px]"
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

                  {/* Add Event Button */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleOpenAddEvent}
                      className="px-5 py-2.5 bg-brand-gold hover:bg-brand-gold-dark text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 whitespace-nowrap flex items-center gap-1.5"
                    >
                      <PlusIcon className="w-4 h-4" />
                      <span>Add New Event</span>
                    </button>
                  </div>

                </div>

                {/* VISUAL EVENT CARDS GRID */}
                <div className="space-y-4">
                  {filteredEvents.length === 0 ? (
                    <div className="bg-[#121318] border border-zinc-800 rounded-3xl p-12 text-center space-y-3">
                      <SparklesIcon className="w-8 h-8 text-zinc-500 mx-auto" />
                      <h3 className="text-base font-black text-white uppercase">No Events Found</h3>
                      <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                        No events match your current filter criteria. Click "Add New Event" above to create one.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredEvents.map(event => {
                        const fillPercent = Math.round((event.registeredCount / (event.maxParticipants || 1)) * 100);

                        return (
                          <div
                            key={event.id}
                            className="bg-[#0f1015] border border-zinc-800/90 hover:border-brand-gold/50 rounded-2xl p-4 space-y-3 transition-all duration-200 hover:shadow-[0_8px_25px_rgba(0,0,0,0.5)] relative group flex flex-col justify-between"
                          >
                            <div className="space-y-2.5">
                              
                              {/* Header: Category Pill & Fee Badge */}
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${
                                    event.category === 'sports'
                                      ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/80'
                                      : 'bg-amber-950/80 text-amber-400 border border-amber-800/80'
                                  }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${event.category === 'sports' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                                    <span>{event.category === 'sports' ? 'Sports' : 'Cultural'}</span>
                                  </span>

                                  <span className="bg-zinc-900/80 border border-zinc-800 text-zinc-300 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider">
                                    {event.type}
                                  </span>
                                </div>

                                <div className="bg-amber-500/10 border border-brand-gold/30 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                                  <span className="text-[9px] text-zinc-400 font-bold uppercase">Fee:</span>
                                  <span className="text-xs font-black text-brand-gold">₹{event.price ?? 150}</span>
                                </div>
                              </div>

                              {/* Event Title */}
                              <div>
                                <h3 className="text-base font-black text-white group-hover:text-brand-gold transition-colors tracking-tight leading-snug truncate">
                                  {event.title}
                                </h3>
                              </div>

                              {/* Metadata Grid Pill Box */}
                              <div className="bg-[#08090c] border border-zinc-800/70 rounded-xl p-2.5 grid grid-cols-2 gap-1.5 text-xs">
                                <div className="space-y-0.5">
                                  <span className="text-[9px] font-bold uppercase text-zinc-500 block">Schedule</span>
                                  <span className="font-bold text-zinc-200 text-[10px] flex items-center gap-1">
                                    <CalendarIcon className="w-3 h-3 text-zinc-400 shrink-0" />
                                    <span className="truncate">Day {event.day} ({event.date})</span>
                                  </span>
                                </div>

                                <div className="space-y-0.5">
                                  <span className="text-[9px] font-bold uppercase text-zinc-500 block">Timing</span>
                                  <span className="font-bold text-zinc-300 text-[10px] flex items-center gap-1">
                                    <ClockIcon className="w-3 h-3 text-zinc-400 shrink-0" />
                                    <span className="truncate">{event.time}</span>
                                  </span>
                                </div>

                                <div className="col-span-2 space-y-0.5 border-t border-zinc-800/50 pt-1.5 mt-0.5">
                                  <span className="text-[9px] font-bold uppercase text-zinc-500 block">Venue</span>
                                  <span className="font-bold text-white text-[10px] flex items-center gap-1 truncate">
                                    <MapPinIcon className="w-3 h-3 text-zinc-400 shrink-0" />
                                    <span className="truncate">{event.venue}</span>
                                  </span>
                                </div>
                              </div>

                              {/* Slots Fill Capacity Progress */}
                              <div className="space-y-1 pt-0.5">
                                <div className="flex justify-between items-center text-[10px] font-bold">
                                  <span className="text-zinc-400">Slots Filled:</span>
                                  <span className="text-white font-black">
                                    {event.registeredCount} / {event.maxParticipants} <span className="text-zinc-500 text-[9px]">({fillPercent}%)</span>
                                  </span>
                                </div>
                                <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                                  <div
                                    className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-amber-500 rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min(fillPercent, 100)}%` }}
                                  />
                                </div>
                              </div>

                            </div>

                            {/* Card Footer Actions */}
                            <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-zinc-800/80 mt-2.5 text-[11px]">
                              <button
                                onClick={() => router.push(`/admin/events/${event.id}/participants`)}
                                className="flex-1 py-1.5 px-2 bg-amber-500/10 hover:bg-amber-500/20 border border-brand-gold/40 text-brand-gold hover:text-white font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 active:scale-95 whitespace-nowrap text-[10px]"
                                title="View Dedicated Registered Participants Page"
                              >
                                <UsersIcon className="w-3 h-3 text-brand-gold shrink-0" />
                                <span>Participants ({event.registeredCount})</span>
                              </button>

                              <button
                                onClick={() => handleToggleEventLock(event)}
                                className={`py-1.5 px-2 border font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 active:scale-95 text-[10px] ${
                                  event.isLocked
                                    ? 'bg-red-950/80 border-red-800 text-red-400 hover:text-white'
                                    : 'bg-emerald-950/40 border-emerald-800/60 text-emerald-400 hover:text-white'
                                }`}
                                title={event.isLocked ? 'Click to Unlock Registrations' : 'Click to Lock Registrations'}
                              >
                                {event.isLocked ? <LockClosedIcon className="w-3 h-3 text-red-400 shrink-0" /> : <LockOpenIcon className="w-3 h-3 text-emerald-400 shrink-0" />}
                                <span>{event.isLocked ? 'Locked' : 'Open'}</span>
                              </button>

                              <button
                                onClick={() => handleOpenEditEvent(event)}
                                className="py-1.5 px-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 hover:text-white font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 active:scale-95 text-[10px]"
                                title="Edit Event Details"
                              >
                                <PencilIcon className="w-3 h-3 shrink-0" />
                                <span>Edit</span>
                              </button>

                              <button
                                onClick={() => handleDeleteEvent(event.id, event.title)}
                                className="py-1.5 px-2 bg-red-950/40 hover:bg-red-900/80 text-red-400 hover:text-white border border-red-900/60 font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 active:scale-95 text-[10px]"
                                title="Delete Event"
                              >
                                <TrashIcon className="w-3 h-3 shrink-0" />
                                <span>Delete</span>
                              </button>
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* TAB 2: CLUBS & REVENUE SPLIT (RAZORPAY) */}
            {activeTab === 'clubs' && (
              <div className="space-y-8">
                
                {/* Master Financial & Razorpay Gateway Banner */}
                <div className="bg-gradient-to-br from-[#121820] via-[#0d1016] to-[#07080a] border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
                  
                  {/* Subtle Ambient Background Glows */}
                  <div className="absolute top-0 right-0 w-[400px] h-[300px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute bottom-0 left-1/3 w-[300px] h-[200px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10 space-y-6">
                    
                    {/* Header Row */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-zinc-800/80 pb-6">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xl shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                            <CreditCardIcon className="w-5 h-5 text-emerald-400" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h2 className="text-2xl font-black uppercase text-white tracking-tight">
                                Clubs Revenue & Razorpay Money Split
                              </h2>
                              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-black uppercase px-3 py-1 rounded-full shadow-inner flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Razorpay Route Ready
                              </span>
                            </div>
                            <p className="text-xs text-zinc-400 font-medium">
                              Live festival collection tracking in Indian Rupees (₹) with automated 80/20 club split calculations.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Total Fest Collection Banner Card */}
                      <div className="bg-[#090b0e] border border-emerald-500/30 rounded-2xl p-4 sm:p-5 flex items-center gap-5 shadow-xl">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-black flex items-center justify-center text-2xl font-black shadow-[0_0_25px_rgba(16,185,129,0.4)]">
                          ₹
                        </div>
                        <div>
                          <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Total Gross Fest Collection</span>
                          <span className="text-3xl font-black text-white tracking-tight">₹{totalRevenue.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>

                    {/* Summary 4-Column Metric Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      
                      <div className="bg-[#0a0c10] border border-zinc-800 rounded-2xl p-4 space-y-1">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Currency & Settlement</span>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-black text-white">INR (₹)</span>
                          <span className="text-[10px] bg-blue-950 text-blue-400 border border-blue-800 px-2 py-0.5 rounded-full font-bold">Standard UPI</span>
                        </div>
                        <p className="text-[10px] text-zinc-400">Razorpay Payment Links & Gateways</p>
                      </div>

                      <div className="bg-[#0a0c10] border border-zinc-800 rounded-2xl p-4 space-y-1">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Est. 80% Clubs Disbursement</span>
                        <div className="text-xl font-black text-emerald-400">
                          ₹{Math.round(totalRevenue * 0.8).toLocaleString('en-IN')}
                        </div>
                        <p className="text-[10px] text-zinc-400">Allocated directly to club sub-accounts</p>
                      </div>

                      <div className="bg-[#0a0c10] border border-zinc-800 rounded-2xl p-4 space-y-1">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Est. 20% Fest Organization Fund</span>
                        <div className="text-xl font-black text-brand-gold">
                          ₹{Math.round(totalRevenue * 0.2).toLocaleString('en-IN')}
                        </div>
                        <p className="text-[10px] text-zinc-400">Central fest operations & infrastructure</p>
                      </div>

                      <div className="bg-[#0a0c10] border border-zinc-800 rounded-2xl p-4 space-y-1">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Splitting Engine</span>
                        <div className="text-sm font-black text-amber-400">Razorpay Route (API)</div>
                        <p className="text-[10px] text-zinc-400">Automatic sub-merchant payouts</p>
                      </div>

                    </div>

                  </div>
                </div>

                {/* Club Cards Visual Showcase Grid */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <div>
                      <h3 className="text-lg font-black uppercase text-white tracking-tight flex items-center gap-2">
                        <BuildingLibraryIcon className="w-5 h-5 text-emerald-400" />
                        <span>Festival Clubs & Department Collections</span>
                      </h3>
                      <p className="text-xs text-zinc-400">Individual revenue shares and split allocations per department</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {clubsList.map(club => {
                      const clubGross = club.events.reduce((sum, e) => sum + ((e.price || 0) * e.registeredCount), 0);
                      const clubRegistrants = club.events.reduce((sum, e) => sum + e.registeredCount, 0);
                      const clubShare = Math.round(clubGross * 0.8);
                      const centralShare = Math.round(clubGross * 0.2);
                      const percentOfTotal = totalRevenue > 0 ? Math.round((clubGross / totalRevenue) * 100) : 0;

                      return (
                        <div 
                          key={club.id} 
                          className="bg-[#121318] border border-zinc-800/80 hover:border-emerald-500/50 rounded-3xl p-6 space-y-5 transition-all hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group relative overflow-hidden"
                        >
                          {/* Card Header */}
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-700/80 group-hover:border-emerald-500/50 flex items-center justify-center text-2xl transition-all shadow-md">
                                {club.icon}
                              </div>
                              <div>
                                <h4 className="font-black text-white text-base group-hover:text-emerald-400 transition-colors">
                                  {club.name}
                                </h4>
                                <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-wider">
                                  {club.category}
                                </span>
                              </div>
                            </div>

                            <span className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-black px-2.5 py-1 rounded-full">
                              ₹{clubGross.toLocaleString('en-IN')}
                            </span>
                          </div>

                          {/* Stats Metrics Row */}
                          <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="bg-[#07080a] border border-zinc-800/80 rounded-xl p-3">
                              <span className="text-[10px] text-zinc-400 font-bold block uppercase">Active Events</span>
                              <span className="text-base font-black text-white">{club.events.length}</span>
                            </div>

                            <div className="bg-[#07080a] border border-zinc-800/80 rounded-xl p-3">
                              <span className="text-[10px] text-zinc-400 font-bold block uppercase">Paid Registrations</span>
                              <span className="text-base font-black text-amber-400">{clubRegistrants}</span>
                            </div>
                          </div>

                          {/* Revenue Progress Bar */}
                          <div className="space-y-1.5 pt-1">
                            <div className="flex justify-between text-[11px] font-bold">
                              <span className="text-zinc-400">Share of Fest Total</span>
                              <span className="text-emerald-400">{percentOfTotal}%</span>
                            </div>
                            <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                              <div 
                                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-500"
                                style={{ width: `${percentOfTotal}%` }}
                              />
                            </div>
                          </div>

                          {/* Money Split Allocation Box */}
                          <div className="bg-[#090b0e] border border-zinc-800/80 rounded-2xl p-3.5 space-y-2 text-xs">
                            <div className="flex justify-between items-center">
                              <span className="text-zinc-400 text-[11px] font-medium">Est. 80% Club Account:</span>
                              <span className="font-black text-emerald-400 text-sm">₹{clubShare.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex justify-between items-center border-t border-zinc-800/60 pt-2">
                              <span className="text-zinc-400 text-[11px] font-medium">Est. 20% Central Pool:</span>
                              <span className="font-black text-brand-gold text-sm">₹{centralShare.toLocaleString('en-IN')}</span>
                            </div>
                          </div>

                          {/* Footer Tag */}
                          <div className="flex justify-between items-center text-[10px] text-zinc-400 font-bold pt-1 border-t border-zinc-800/60">
                            <span>Sub-merchant Account</span>
                            <span className="text-emerald-400 flex items-center gap-1">
                              <CreditCardIcon className="w-3 h-3 text-emerald-400" />
                              <span>Razorpay Route Ready</span>
                            </span>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Master Financial Allocation Table */}
                <div className="bg-[#121318] border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl space-y-0">
                  <div className="p-5 border-b border-zinc-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h3 className="font-black text-white uppercase text-base tracking-tight flex items-center gap-2">
                        <CreditCardIcon className="w-5 h-5 text-emerald-400" />
                        <span>Detailed Financial Allocation Table</span>
                      </h3>
                      <p className="text-xs text-zinc-400">Complete breakdown of all event revenue and split percentages</p>
                    </div>

                    <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 px-3 py-1.5 rounded-xl text-xs font-bold">
                      Settlement Engine: 80% Club / 20% Fest
                    </span>
                  </div>

                  <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-zinc-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#181920] border-b border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider">
                        <tr>
                          <th className="px-3.5 py-3.5 whitespace-nowrap">Club Name</th>
                          <th className="px-3.5 py-3.5 whitespace-nowrap">Domain</th>
                          <th className="px-3.5 py-3.5 whitespace-nowrap">Events</th>
                          <th className="px-3.5 py-3.5 whitespace-nowrap">Registrants</th>
                          <th className="px-3.5 py-3.5 whitespace-nowrap">Gross (₹)</th>
                          <th className="px-3.5 py-3.5 whitespace-nowrap">Club 80% (₹)</th>
                          <th className="px-3.5 py-3.5 whitespace-nowrap">Fest 20% (₹)</th>
                          <th className="px-3.5 py-3.5 text-right whitespace-nowrap">Razorpay Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60">
                        {clubsList.map(club => {
                          const clubGross = club.events.reduce((sum, e) => sum + ((e.price || 0) * e.registeredCount), 0);
                          const clubRegistrants = club.events.reduce((sum, e) => sum + e.registeredCount, 0);
                          const clubShare = Math.round(clubGross * 0.8);
                          const centralShare = Math.round(clubGross * 0.2);

                          return (
                            <tr key={club.id} className="hover:bg-zinc-900/60 transition-colors">
                              <td className="px-3.5 py-3 font-black text-white text-xs whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <span className="text-base">{club.icon}</span>
                                  <span>{club.name}</span>
                                </div>
                              </td>
                              <td className="px-3.5 py-3 whitespace-nowrap">
                                <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-zinc-900 text-zinc-300 border border-zinc-700">
                                  {club.category}
                                </span>
                              </td>
                              <td className="px-3.5 py-3 font-bold text-white text-xs whitespace-nowrap">
                                {club.events.length} Events
                              </td>
                              <td className="px-3.5 py-3 font-bold text-amber-400 text-xs whitespace-nowrap">
                                {clubRegistrants} Students
                              </td>
                              <td className="px-3.5 py-3 font-black text-emerald-400 text-sm whitespace-nowrap">
                                ₹{clubGross.toLocaleString('en-IN')}
                              </td>
                              <td className="px-3.5 py-3 font-bold text-emerald-300 text-xs whitespace-nowrap">
                                ₹{clubShare.toLocaleString('en-IN')}
                              </td>
                              <td className="px-3.5 py-3 font-bold text-brand-gold text-xs whitespace-nowrap">
                                ₹{centralShare.toLocaleString('en-IN')}
                              </td>
                              <td className="px-3.5 py-3 text-right whitespace-nowrap">
                                <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-950 text-emerald-400 border border-emerald-800 shadow-inner whitespace-nowrap inline-flex items-center gap-1">
                                  <CreditCardIcon className="w-3 h-3 text-emerald-400" />
                                  <span>ROUTE READY</span>
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 3: REGISTERED STUDENTS & PASSWORDS */}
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
                    <DownloadIcon className="w-4 h-4" />
                    <span>Export All Students + Passwords to CSV</span>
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
                          <th className="p-4">Phone No</th>
                          <th className="p-4">User Password</th>
                          <th className="p-4">Registered Events</th>
                          <th className="p-4 text-right">Actions</th>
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
                              <td className="p-4 text-amber-400 font-bold font-mono">{student.phoneNo || 'N/A'}</td>
                              
                              {/* Password Cell with Show/Hide Eye Toggle */}
                              <td className="p-4">
                                <div className="flex items-center gap-2 font-mono">
                                  <span className="text-amber-400 font-bold select-all bg-black/40 px-2 py-1 rounded border border-zinc-800">
                                    {isPwdVisible ? (student.password || 'N/A') : '••••••••'}
                                  </span>
                                  <button
                                    onClick={() => togglePasswordVisibility(student.email)}
                                    className="p-1.5 rounded text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 text-[10px] flex items-center gap-1 font-sans"
                                    title={isPwdVisible ? 'Hide Password' : 'Show Password'}
                                  >
                                    {isPwdVisible ? <EyeSlashIcon className="w-3 h-3" /> : <EyeIcon className="w-3 h-3" />}
                                    <span>{isPwdVisible ? 'Hide' : 'Show'}</span>
                                  </button>
                                </div>
                              </td>

                              <td className="p-4 font-bold text-brand-gold">
                                {student.registeredEvents?.length || 0} events
                              </td>

                              <td className="p-4 text-right">
                                <button
                                  onClick={() => handleOpenEditStudent(student)}
                                  className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg transition-colors border border-zinc-700 text-xs flex items-center gap-1.5 ml-auto"
                                >
                                  <PencilIcon className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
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
                    <DownloadIcon className="w-4 h-4" />
                    <span>Export Selected Event CSV</span>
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
                              <p className="text-xs text-zinc-400 font-medium flex items-center gap-2 mt-0.5">
                                <span className="flex items-center gap-1"><MapPinIcon className="w-3 h-3 text-zinc-500" /> {ev.venue}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><ClockIcon className="w-3 h-3 text-zinc-500" /> {ev.time}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><CalendarIcon className="w-3 h-3 text-zinc-500" /> Day {ev.day}</span>
                              </p>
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

      {/* EVENT REGISTRANTS DEEP-DIVE MODAL */}
      {selectedEventForRegistrants && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#121318] border border-zinc-800 rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-6 relative shadow-2xl my-8">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-zinc-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-white uppercase tracking-tight">
                    {selectedEventForRegistrants.title}
                  </h2>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    selectedEventForRegistrants.category === 'sports'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {selectedEventForRegistrants.category}
                  </span>
                  {selectedEventForRegistrants.isLocked && (
                    <span className="bg-red-950 text-red-400 border border-red-800 text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1">
                      <LockClosedIcon className="w-3 h-3" />
                      <span>Registrations Locked</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 font-medium flex items-center gap-2 pt-0.5">
                  <span className="flex items-center gap-1"><MapPinIcon className="w-3.5 h-3.5 text-zinc-500" /> {selectedEventForRegistrants.venue}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><ClockIcon className="w-3.5 h-3.5 text-zinc-500" /> {selectedEventForRegistrants.time}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><CalendarIcon className="w-3.5 h-3.5 text-zinc-500" /> Day {selectedEventForRegistrants.day} ({selectedEventForRegistrants.date})</span>
                </p>
              </div>

              <button
                onClick={() => setSelectedEventForRegistrants(null)}
                className="w-9 h-9 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* Quick Stats & Export */}
            {(() => {
              const registrants = users.filter(u => u.registeredEvents?.includes(selectedEventForRegistrants.id));
              return (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-[#07080a] border border-zinc-800 rounded-2xl p-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-zinc-500 block">Total Registered Attendees</span>
                      <span className="text-xl font-black text-amber-400">{registrants.length} / {selectedEventForRegistrants.maxParticipants} Slots</span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedEventId(selectedEventForRegistrants.id);
                        setTimeout(() => exportEventRegistrationsCSV(), 100);
                      }}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-1.5"
                    >
                      <DownloadIcon className="w-4 h-4" />
                      <span>Download Attendees CSV</span>
                    </button>
                  </div>

                  {/* Registrants Detailed Table */}
                  <div className="bg-[#07080a] border border-zinc-800 rounded-2xl overflow-hidden shadow-inner">
                    <div className="overflow-x-auto max-h-[450px]">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#14151b] border-b border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider sticky top-0 z-10">
                          <tr>
                            <th className="p-3.5">Leader / Student</th>
                            <th className="p-3.5">Roll No</th>
                            <th className="p-3.5">Branch</th>
                            <th className="p-3.5">Leader Phone No</th>
                            <th className="p-3.5">Email</th>
                            <th className="p-3.5">Team & Teammates</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/60">
                          {registrants.map(u => {
                            const detail = u.registrationDetails?.[selectedEventForRegistrants.id];
                            const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
                            const teammates = detail?.teammates || [];

                            return (
                              <tr key={u.email} className="hover:bg-zinc-900/60 transition-colors">
                                <td className="p-3.5 font-black text-white text-sm">
                                  {u.fullName}
                                </td>
                                <td className="p-3.5 font-bold text-zinc-300 uppercase font-mono">
                                  {u.rollNo}
                                </td>
                                <td className="p-3.5 font-bold text-zinc-400 uppercase">
                                  {u.branch}
                                </td>
                                <td className="p-3.5 font-black text-amber-400 font-mono text-xs select-all">
                                  <span className="flex items-center gap-1"><PhoneIcon className="w-3.5 h-3.5 text-amber-400" /> {leaderPhone}</span>
                                </td>
                                <td className="p-3.5 text-zinc-300 font-mono text-[11px]">
                                  {u.email}
                                </td>
                                <td className="p-3.5 text-zinc-300">
                                  {detail?.teamName && (
                                    <span className="block font-bold text-white mb-1">
                                      Team: {detail.teamName}
                                    </span>
                                  )}
                                  {teammates.length > 0 ? (
                                    <ul className="space-y-0.5 text-[10px]">
                                      {teammates.map((t, idx) => (
                                        <li key={idx} className="text-zinc-400 font-medium">
                                          • {t.name} <span className="font-mono text-zinc-500">({t.rollNo})</span>
                                        </li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <span className="text-zinc-500 italic text-[11px]">Solo Registrant</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}

                          {registrants.length === 0 && (
                            <tr>
                              <td colSpan={6} className="p-8 text-center text-zinc-500 font-medium">
                                No registered attendees for this event yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Modal Footer */}
            <div className="pt-2 border-t border-zinc-800/80 text-right">
              <button
                onClick={() => setSelectedEventForRegistrants(null)}
                className="px-6 py-2.5 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white font-bold rounded-xl text-xs uppercase tracking-wider"
              >
                Close View
              </button>
            </div>

          </div>
        </div>
      )}

      {/* STUDENT PROFILE EDIT MODAL */}
      {selectedStudentForEdit && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#121318] border border-zinc-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 relative shadow-2xl my-8">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
              <div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tight">
                  Edit Student Profile
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Update student personal info, roll number, phone, and login password.
                </p>
              </div>

              <button
                onClick={() => setSelectedStudentForEdit(null)}
                className="w-9 h-9 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStudentEdit} className="space-y-4 text-xs">
              <div>
                <label className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                  Google Email Address (Permanent ID)
                </label>
                <input
                  type="email"
                  value={selectedStudentForEdit.email}
                  disabled
                  className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-500 text-xs font-mono cursor-not-allowed"
                />
              </div>

              <div>
                <label className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={e => setEditFullName(e.target.value)}
                  className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white text-xs font-bold focus:outline-none focus:border-brand-gold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                    Roll Number *
                  </label>
                  <input
                    type="text"
                    value={editRollNo}
                    onChange={e => setEditRollNo(e.target.value)}
                    className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white text-xs font-mono uppercase focus:outline-none focus:border-brand-gold"
                    required
                  />
                </div>

                <div>
                  <label className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                    Branch / Dept *
                  </label>
                  <input
                    type="text"
                    value={editBranch}
                    onChange={e => setEditBranch(e.target.value)}
                    className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white text-xs font-bold uppercase focus:outline-none focus:border-brand-gold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                    Phone Number (Team Leader)
                  </label>
                  <input
                    type="text"
                    value={editPhoneNo}
                    onChange={e => setEditPhoneNo(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-amber-400 text-xs font-mono font-bold focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div>
                  <label className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                    User Password
                  </label>
                  <input
                    type="text"
                    value={editPassword}
                    onChange={e => setEditPassword(e.target.value)}
                    placeholder="User password"
                    className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-white text-xs font-mono focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setSelectedStudentForEdit(null)}
                  className="flex-1 py-3 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white font-bold rounded-xl text-xs uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingStudent}
                  className="flex-1 py-3 bg-brand-gold hover:bg-brand-gold-dark text-black font-black rounded-xl text-xs uppercase tracking-wider shadow-lg transition-all active:scale-95"
                >
                  {savingStudent ? 'Saving...' : 'Save Student Details'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
