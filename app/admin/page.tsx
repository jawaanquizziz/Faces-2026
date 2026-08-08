'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { EventItem, UserSession } from '../lib/mockDb';
import AdminEventModal from '../components/AdminEventModal';
import AdminSlotModal from '../components/AdminSlotModal';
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
  SparklesIcon,
  ShieldCheckIcon,
  ArrowRightIcon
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

  // Live Mobile Preview Sync Key & Panel State
  const [previewRefreshKey, setPreviewRefreshKey] = useState<number>(Date.now());
  const [showMobilePreviewPanel, setShowMobilePreviewPanel] = useState<boolean>(true);

  // Active Tab: 'events' | 'clubs' | 'students' | 'registrations'
  const [activeTab, setActiveTab] = useState<'events' | 'clubs' | 'students' | 'registrations'>('events');

  // Events Tab View Mode: 'grid' | 'table'
  const [eventViewMode, setEventViewMode] = useState<'grid' | 'table'>('grid');

  // Event Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

  // Time Slots Modal state
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [selectedEventForSlots, setSelectedEventForSlots] = useState<EventItem | null>(null);

  // Filters for Events tab
  const [eventSearch, setEventSearch] = useState('');
  const [eventCategoryFilter, setEventCategoryFilter] = useState<'all' | 'sports' | 'cultural'>('all');
  const [eventDayFilter, setEventDayFilter] = useState<number>(0);

  // Filters for Students tab
  const [studentSearch, setStudentSearch] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  // Filter for Event Registrations tab
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [registrationSearch, setRegistrationSearch] = useState('');

  // Student Profile Edit Modal State
  const [selectedStudentForEdit, setSelectedStudentForEdit] = useState<UserSession | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editRollNo, setEditRollNo] = useState('');
  const [editBranch, setEditBranch] = useState('');
  const [editPhoneNo, setEditPhoneNo] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [savingStudent, setSavingStudent] = useState(false);

  // Ref for quick search focus
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedAdmin = sessionStorage.getItem('faces_admin');
    if (savedAdmin === 'true') {
      setIsAdminAuthenticated(true);
      fetchAdminData();
    }
  }, []);

  // Keyboard shortcut listener ('/' key focuses search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        if (searchInputRef.current) {
          searchInputRef.current.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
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

  const handleOpenSlotModal = (event: EventItem) => {
    setSelectedEventForSlots(event);
    setIsSlotModalOpen(true);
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
      `"${u.fullName.replace(/"/g, '""')}"`,
      `"${u.rollNo.replace(/"/g, '""')}"`,
      `"${u.branch.replace(/"/g, '""')}"`,
      `"${u.email}"`,
      `"${(u.password || '').replace(/"/g, '""')}"`,
      `"${u.phoneNo || ''}"`,
      u.registeredEvents?.length || 0,
      `"${(u.registeredEvents || []).join(', ')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FACES_2026_Students_Roster_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportEventRegistrationsCSV = () => {
    const selectedEv = events.find(e => e.id === selectedEventId);
    if (!selectedEv) return;

    const registrants = users.filter(u => u.registeredEvents?.includes(selectedEv.id));
    const headers = ['Student Name', 'Roll Number', 'Branch', 'Email', 'Phone', 'Team Name', 'Team Code', 'Teammates'];

    const rows = registrants.map(u => {
      const detail = u.registrationDetails?.[selectedEv.id];
      const teammatesStr = detail?.teammates ? detail.teammates.map(t => `${t.name} (${t.rollNo})`).join('; ') : 'None';
      const teamName = detail?.teamName || 'Solo Registrant';
      const teamCode = detail?.teamCode || 'N/A';

      return [
        `"${u.fullName.replace(/"/g, '""')}"`,
        `"${u.rollNo.replace(/"/g, '""')}"`,
        `"${u.branch.replace(/"/g, '""')}"`,
        `"${u.email}"`,
        `"${detail?.phoneNo || u.phoneNo || ''}"`,
        `"${teamName.replace(/"/g, '""')}"`,
        `"${teamCode}"`,
        `"${teammatesStr.replace(/"/g, '""')}"`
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

  const exportSingleEventExcel = (ev: EventItem) => {
    const registrants = users.filter(u => u.registeredEvents?.includes(ev.id));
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
      'Bench Substitutes'
    ];

    let sNo = 1;
    const rows: string[][] = [];

    registrants.forEach(u => {
      const detail = u.registrationDetails?.[ev.id];
      const leaderPhone = detail?.phoneNo || u.phoneNo || 'N/A';
      const teamName = detail?.teamName || (ev.type === 'solo' ? 'Solo Entry' : 'Individual');
      const teamCode = detail?.teamCode || 'N/A';
      const teammates = (detail?.teammates || []).map(t => `${t.name} (${t.rollNo})`).join('; ');
      const substitutes = (detail?.substitutes || []).map(s => `${s.name} (${s.rollNo})`).join('; ');
      const isLeader = (detail as any)?.isLeader !== false;

      rows.push([
        String(sNo++),
        `"${ev.title.replace(/"/g, '""')}"`,
        `"${ev.category.toUpperCase()}"`,
        `"Day ${ev.day}"`,
        `"${ev.type.toUpperCase()}"`,
        `"${teamName.replace(/"/g, '""')}"`,
        `"${teamCode}"`,
        `"${u.fullName.replace(/"/g, '""')}"`,
        `"${u.rollNo.replace(/"/g, '""')}"`,
        `"${u.branch.replace(/"/g, '""')}"`,
        `"${leaderPhone}"`,
        `"${u.email}"`,
        `"${isLeader && ev.type !== 'solo' ? 'Captain' : 'Member'}"`,
        `"${teammates.replace(/"/g, '""')}"`,
        `"${substitutes.replace(/"/g, '""')}"`
      ]);
    });

    // UTF-8 BOM for Microsoft Excel auto-detect
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${ev.title.replace(/[^a-zA-Z0-9]/g, '_')}_Registered_Participants_Excel.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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

  // Calculations
  const totalStudents = users.length;
  const totalEventRegistrations = users.reduce((acc, u) => acc + (u.registeredEvents?.length || 0), 0);
  const totalRevenue = events.reduce((sum, e) => sum + ((e.price || 0) * (e.registeredCount || 0)), 0);
  const sportsCount = events.filter(e => e.category === 'sports').length;
  const culturalCount = events.filter(e => e.category === 'cultural').length;
  const highCapacityEvents = events.filter(e => e.maxParticipants > 0 && (e.registeredCount / e.maxParticipants) >= 0.8);
  const lockedEventsCount = events.filter(e => e.isLocked).length;

  // Club Revenue Breakdown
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

  // Auth Gate
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#050608] flex items-center justify-center p-4 font-sans relative overflow-hidden selection:bg-brand-gold selection:text-black">
        {/* Background Radial Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-gold/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[350px] h-[350px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="w-full max-w-md bg-[#101218]/90 backdrop-blur-2xl border border-zinc-700/80 rounded-3xl p-8 space-y-6 shadow-[0_20px_50px_rgba(0,0,0,0.8)] z-10 animate-slideUp">
          
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-gold/20 to-amber-600/10 border border-brand-gold/40 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(233,156,5,0.25)]">
              <ShieldCheckIcon className="w-8 h-8 text-brand-gold" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white uppercase tracking-tight font-outfit">
                EXECUTIVE <span className="text-brand-gold">ADMIN CONSOLE</span>
              </h1>
              <p className="text-xs text-zinc-400 font-medium mt-1">
                FACES 2026 Operations & Management Control Center
              </p>
            </div>
          </div>

          {authError && (
            <div className="p-3.5 bg-rose-950/80 border border-rose-800/80 rounded-xl text-rose-300 text-xs font-bold text-center animate-fadeIn flex items-center justify-center gap-2" role="alert">
              <span>⚠️</span>
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-passcode-input" className="text-[11px] text-zinc-300 font-bold uppercase tracking-wider block">
                Security Passcode
              </label>
              <input
                id="admin-passcode-input"
                type="password"
                value={passcode}
                onChange={e => setPasscode(e.target.value)}
                placeholder="Passcode (Default: FACES2026ADMIN)"
                className="w-full bg-[#08090d] border border-zinc-700 rounded-xl px-4 py-3.5 text-white text-sm admin-focus font-mono"
                required
              />
              <p className="text-[10px] text-zinc-400 mt-1">
                Default Access Code: <code className="text-brand-gold font-mono bg-black/40 px-1.5 py-0.5 rounded border border-zinc-800">FACES2026ADMIN</code>
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-brand-gold via-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black uppercase text-xs tracking-widest rounded-xl transition-all shadow-[0_8px_25px_rgba(233,156,5,0.3)] active:scale-[0.98] flex items-center justify-center gap-2 admin-focus"
            >
              <span>Authenticate & Access Suite</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2 border-t border-zinc-800/60">
            <button
              onClick={() => router.push('/')}
              className="text-xs text-zinc-400 hover:text-white transition-colors font-medium flex items-center justify-center gap-1 mx-auto admin-focus rounded-lg px-2 py-1"
            >
              <span>← Return to Student App</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050608] text-white font-sans flex flex-col selection:bg-brand-gold selection:text-black">
      
      {/* Executive Header Navbar */}
      <header className="bg-[#0b0c10]/95 backdrop-blur-xl border-b border-zinc-800 px-4 sm:px-6 py-3.5 sticky top-0 z-40 shadow-xl">
        <div className="max-w-[1700px] mx-auto flex flex-wrap items-center justify-between gap-3">
          
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-gold to-amber-600 text-black flex items-center justify-center font-black text-sm shadow-[0_0_20px_rgba(233,156,5,0.3)]">
              F26
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black text-white tracking-tight uppercase font-outfit">
                  FACES 2026 <span className="text-brand-gold">ADMIN</span>
                </h1>
                <span className="badge-emerald text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1 hidden sm:flex" aria-live="polite">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Supabase Sync Active</span>
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 hidden md:block font-medium">
                Central Operations Control • Real-time Registrations & Revenue Analytics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={fetchAdminData}
              disabled={loadingData}
              aria-label="Refresh Dashboard Data"
              className="p-2.5 bg-[#121318] hover:bg-zinc-800 border border-zinc-800 rounded-xl text-zinc-300 hover:text-white transition-all text-xs font-bold admin-focus"
              title="Refresh Dashboard Data"
            >
              <span className={`block ${loadingData ? 'animate-spin' : ''}`}>🔄</span>
            </button>

            <button
              onClick={() => setShowMobilePreviewPanel(!showMobilePreviewPanel)}
              aria-pressed={showMobilePreviewPanel}
              className={`px-3 py-2 border rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 admin-focus ${
                showMobilePreviewPanel
                  ? 'bg-brand-gold text-black border-brand-gold font-black shadow-[0_0_15px_rgba(233,156,5,0.3)]'
                  : 'bg-[#121318] border-zinc-800 text-zinc-300 hover:text-white'
              }`}
            >
              <span>Live Phone Split View</span>
              <span className="text-[9px] bg-black/40 px-1.5 py-0.5 rounded font-mono font-bold">
                {showMobilePreviewPanel ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              onClick={() => router.push('/')}
              className="px-3.5 py-2 bg-[#121318] border border-zinc-800 text-xs font-bold text-zinc-300 hover:text-white rounded-xl transition-all hidden sm:block admin-focus"
            >
              Student Web App
            </button>

            <button
              onClick={handleAdminLogout}
              className="px-3.5 py-2 bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-xs font-black uppercase tracking-wider text-rose-300 hover:text-white rounded-xl transition-all shadow-md flex items-center gap-1.5 active:scale-95 admin-focus"
            >
              <LogOutIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Container - Split View with Mobile Preview */}
      <main className="flex-1 max-w-[1700px] w-full mx-auto p-4 sm:p-6 space-y-6">
        
        {/* KPI Metrics Dashboard Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          <div className="admin-card admin-card-hover rounded-2xl p-5 space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Total Registered</span>
              <span className="badge-cyan text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <UsersIcon className="w-3 h-3" />
                <span>Students</span>
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-white tracking-tight font-outfit">{totalStudents}</div>
            <p className="text-[11px] text-zinc-400 font-medium">Verified Registered Students</p>
          </div>

          <div className="admin-card admin-card-hover rounded-2xl p-5 space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Event Registrations</span>
              <span className="badge-gold text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <CalendarIcon className="w-3 h-3" />
                <span>Active Slots</span>
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-brand-gold tracking-tight font-outfit">{totalEventRegistrations}</div>
            <p className="text-[11px] text-zinc-400 font-medium">Total Reserved Festival Seats</p>
          </div>

          <div className="admin-card admin-card-hover rounded-2xl p-5 space-y-2 relative overflow-hidden border-emerald-500/30">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Gross Revenue</span>
              <span className="badge-emerald text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <CreditCardIcon className="w-3 h-3" />
                <span>Razorpay Route</span>
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-emerald-400 tracking-tight font-outfit">₹{totalRevenue.toLocaleString('en-IN')}</div>
            <p className="text-[11px] text-zinc-400 font-medium">Est. 80% Club / 20% Central Split</p>
          </div>

          <div className="admin-card admin-card-hover rounded-2xl p-5 space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Active Events</span>
              <span className="badge-purple text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <SparklesIcon className="w-3 h-3" />
                <span>Live Roster</span>
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-black text-purple-300 tracking-tight font-outfit">{events.length}</div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-300">
              <span className="text-emerald-400">{sportsCount} Sports</span>
              <span>•</span>
              <span className="text-amber-400">{culturalCount} Cultural</span>
            </div>
          </div>

        </div>

        {/* Accessible Tab Navigation Bar */}
        <div 
          className="bg-[#0b0c10] border border-zinc-800 rounded-2xl p-1.5 flex gap-1.5 overflow-x-auto text-xs font-black uppercase tracking-wider scrollbar-none"
          role="tablist"
          aria-label="Admin console tab navigation"
        >
          <button
            id="tab-events"
            role="tab"
            aria-selected={activeTab === 'events'}
            aria-controls="panel-events"
            onClick={() => setActiveTab('events')}
            className={`py-3 px-5 rounded-xl transition-all whitespace-nowrap flex items-center gap-2 admin-focus ${
              activeTab === 'events'
                ? 'bg-brand-gold text-black font-black shadow-[0_4px_15px_rgba(233,156,5,0.25)]'
                : 'text-zinc-300 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            <span>Events Management</span>
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono ${
              activeTab === 'events' ? 'bg-black/30 text-black font-bold' : 'bg-zinc-800 text-zinc-300'
            }`}>{events.length}</span>
          </button>

          <button
            id="tab-clubs"
            role="tab"
            aria-selected={activeTab === 'clubs'}
            aria-controls="panel-clubs"
            onClick={() => setActiveTab('clubs')}
            className={`py-3 px-5 rounded-xl transition-all whitespace-nowrap flex items-center gap-2 admin-focus ${
              activeTab === 'clubs'
                ? 'bg-brand-gold text-black font-black shadow-[0_4px_15px_rgba(233,156,5,0.25)]'
                : 'text-zinc-300 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <CreditCardIcon className="w-4 h-4" />
            <span>Clubs Revenue Split</span>
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
              activeTab === 'clubs' ? 'bg-black/30 text-black' : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
            }`}>₹{totalRevenue.toLocaleString('en-IN')}</span>
          </button>

          <button
            id="tab-students"
            role="tab"
            aria-selected={activeTab === 'students'}
            aria-controls="panel-students"
            onClick={() => setActiveTab('students')}
            className={`py-3 px-5 rounded-xl transition-all whitespace-nowrap flex items-center gap-2 admin-focus ${
              activeTab === 'students'
                ? 'bg-brand-gold text-black font-black shadow-[0_4px_15px_rgba(233,156,5,0.25)]'
                : 'text-zinc-300 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <UsersIcon className="w-4 h-4" />
            <span>Students Database & Passwords</span>
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono ${
              activeTab === 'students' ? 'bg-black/30 text-black font-bold' : 'bg-zinc-800 text-zinc-300'
            }`}>{users.length}</span>
          </button>

          <button
            id="tab-registrations"
            role="tab"
            aria-selected={activeTab === 'registrations'}
            aria-controls="panel-registrations"
            onClick={() => setActiveTab('registrations')}
            className={`py-3 px-5 rounded-xl transition-all whitespace-nowrap flex items-center gap-2 admin-focus ${
              activeTab === 'registrations'
                ? 'bg-brand-gold text-black font-black shadow-[0_4px_15px_rgba(233,156,5,0.25)]'
                : 'text-zinc-300 hover:text-white hover:bg-zinc-900/60'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Registrations Breakdown</span>
          </button>
        </div>

        {/* Split Screen Layout: Console Panel (Left) & Live Phone Preview (Right) */}
        <div className={`grid grid-cols-1 ${showMobilePreviewPanel ? 'xl:grid-cols-3' : 'grid-cols-1'} gap-6 items-start`}>
          
          {/* LEFT: Admin Console Controls */}
          <div className={`${showMobilePreviewPanel ? 'xl:col-span-2' : 'col-span-1'} space-y-4`}>
            
            {/* TAB 1: EVENTS MANAGEMENT */}
            {activeTab === 'events' && (
              <div id="panel-events" role="tabpanel" aria-labelledby="tab-events" className="space-y-6 animate-fadeIn">
                
                {/* Header & Filter Bar matching reference screenshot */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-black uppercase text-white tracking-tight font-outfit">
                      All Events
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                    {/* Search Bar Pill */}
                    <div className="relative flex-1 md:w-60 min-w-[180px]">
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={eventSearch}
                        onChange={e => setEventSearch(e.target.value)}
                        placeholder="🔍 Search events..."
                        className="bg-[#0e1017] border border-zinc-800 rounded-full px-4 py-2 text-xs text-white placeholder-zinc-500 w-full admin-focus"
                      />
                    </div>

                    {/* Filter dropdowns */}
                    <select
                      aria-label="Filter events by domain"
                      value={eventCategoryFilter}
                      onChange={e => setEventCategoryFilter(e.target.value as any)}
                      className="bg-[#0e1017] border border-zinc-800 rounded-full px-3 py-2 text-xs text-white font-bold admin-focus"
                    >
                      <option value="all">All Domains</option>
                      <option value="sports">Sports</option>
                      <option value="cultural">Cultural</option>
                    </select>

                    <select
                      aria-label="Filter events by day"
                      value={eventDayFilter}
                      onChange={e => setEventDayFilter(Number(e.target.value))}
                      className="bg-[#0e1017] border border-zinc-800 rounded-full px-3 py-2 text-xs text-white font-bold admin-focus"
                    >
                      <option value={0}>All Days</option>
                      <option value={1}>Day 1</option>
                      <option value={2}>Day 2</option>
                      <option value={3}>Day 3</option>
                    </select>

                    {/* Blue Students Report Button */}
                    <button
                      onClick={exportStudentsCSV}
                      className="px-3.5 py-2 bg-blue-950/90 hover:bg-blue-900 border border-blue-700/80 text-blue-300 font-bold text-xs rounded-full transition-all flex items-center gap-1.5 active:scale-95 admin-focus"
                    >
                      <UsersIcon className="w-3.5 h-3.5" />
                      <span>Students Report</span>
                    </button>

                    {/* Create Event Button */}
                    <button
                      onClick={handleOpenAddEvent}
                      className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-full transition-all active:scale-95 flex items-center gap-1.5 admin-focus border border-zinc-700"
                    >
                      <PlusIcon className="w-3.5 h-3.5" />
                      <span>+ Create Event</span>
                    </button>

                    {/* View Switcher: Grid vs Table */}
                    <div className="bg-[#08090d] border border-zinc-800 rounded-full p-1 flex items-center gap-1">
                      <button
                        onClick={() => setEventViewMode('grid')}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all admin-focus ${
                          eventViewMode === 'grid' ? 'bg-zinc-800 text-white font-black' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Grid
                      </button>
                      <button
                        onClick={() => setEventViewMode('table')}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all admin-focus ${
                          eventViewMode === 'table' ? 'bg-zinc-800 text-white font-black' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Table
                      </button>
                    </div>
                  </div>

                </div>

                {/* EVENTS VIEW MODE RENDERING */}
                {filteredEvents.length === 0 ? (
                  <div className="admin-card rounded-3xl p-12 text-center space-y-3 border-dashed border-zinc-800">
                    <SparklesIcon className="w-10 h-10 text-zinc-500 mx-auto" />
                    <h3 className="text-base font-black text-white uppercase font-outfit">No Matching Events Found</h3>
                    <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                      Try clearing search filters or click "+ Create Event" above to create one.
                    </p>
                  </div>
                ) : eventViewMode === 'grid' ? (
                  /* EVENTS CARDS GRID VIEW (Matching Screenshot) */
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredEvents.map(event => {
                      return (
                        <div
                          key={event.id}
                          className="bg-[#10131d]/95 border border-zinc-800/90 hover:border-zinc-700/80 rounded-2xl p-5 space-y-4 shadow-2xl transition-all flex flex-col justify-between group"
                        >
                          <div className="space-y-3">
                            
                            {/* Row 1: Badges & Price */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="bg-zinc-800/90 border border-zinc-700/60 text-white font-black text-[10px] uppercase px-2.5 py-1 rounded-md tracking-wider">
                                  {event.type === 'team' ? 'GROUP' : event.type.toUpperCase()}
                                </span>
                                <span className="bg-zinc-800/60 text-zinc-300 font-bold text-[10px] px-2 py-1 rounded-md">
                                  Day {event.day}
                                </span>
                              </div>
                              
                              <span className="text-zinc-300 font-mono font-bold text-base">
                                ₹{event.price ?? 0}
                              </span>
                            </div>

                            {/* Row 2: Event Title */}
                            <div>
                              <h3 className="text-xl font-bold text-white tracking-tight font-sans leading-snug truncate">
                                {event.title}
                              </h3>
                            </div>

                            {/* Row 3: Status & Registration Stats */}
                            <div className="flex items-center justify-between text-xs pt-1">
                              <span className={event.isLocked ? "text-rose-400 font-bold" : "text-emerald-400 font-bold"}>
                                {event.isLocked ? "Locked" : "Published"}
                              </span>
                              <span className="bg-zinc-900/90 border border-zinc-800 text-zinc-300 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold">
                                {event.registeredCount} / {event.maxParticipants} {event.type === 'solo' ? 'Reg' : 'Teams'}
                              </span>
                            </div>

                          </div>

                          {/* Row 4: 5 Action Pill Buttons */}
                          <div className="grid grid-cols-5 gap-1.5 pt-3 border-t border-zinc-800/60">
                            {/* 1. Edit */}
                            <button
                              onClick={() => handleOpenEditEvent(event)}
                              className="col-span-1 bg-zinc-800/90 hover:bg-zinc-700 text-white py-2 px-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all admin-focus"
                              title="Edit Event"
                            >
                              <PencilIcon className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Edit</span>
                            </button>

                            {/* 2. Slots (Opens Time Slots Manager Modal) */}
                            <button
                              onClick={() => handleOpenSlotModal(event)}
                              className={`col-span-1 py-2 px-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all admin-focus ${
                                event.isLocked
                                  ? 'bg-rose-950/80 border border-rose-800/80 text-rose-300 hover:bg-rose-900'
                                  : 'bg-emerald-950/80 border border-emerald-800/80 text-emerald-300 hover:bg-emerald-900'
                              }`}
                              title="Manage Event Time Slots & Batches"
                            >
                              {event.isLocked ? <LockClosedIcon className="w-3.5 h-3.5" /> : <LockOpenIcon className="w-3.5 h-3.5" />}
                              <span className="hidden sm:inline">Slots</span>
                            </button>

                            {/* 3. Users */}
                            <button
                              onClick={() => router.push(`/admin/events/${event.id}/participants`)}
                              className="col-span-1 bg-blue-950/80 border border-blue-800/80 hover:bg-blue-900 text-blue-300 py-2 px-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all admin-focus"
                              title="View Registered Participants"
                            >
                              <UsersIcon className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Users</span>
                            </button>

                            {/* 4. Download Excel */}
                            <button
                              onClick={() => exportSingleEventExcel(event)}
                              className="col-span-1 bg-indigo-950/80 border border-indigo-800/80 hover:bg-indigo-900 text-indigo-300 py-2 px-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all admin-focus"
                              title="Download Registered Participants List (Excel)"
                            >
                              <DownloadIcon className="w-3.5 h-3.5" />
                            </button>

                            {/* 5. Delete */}
                            <button
                              onClick={() => handleDeleteEvent(event.id, event.title)}
                              className="col-span-1 bg-rose-950/60 border border-rose-900/80 hover:bg-rose-900 text-rose-400 py-2 px-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all admin-focus"
                              title="Delete Event"
                            >
                              <TrashIcon className="w-3.5 h-3.5" />
                            </button>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* EVENTS TABLE VIEW */
                  <div className="admin-card rounded-2xl overflow-hidden shadow-xl">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#0e0f14] border-b border-zinc-800 text-zinc-300 font-bold uppercase tracking-wider">
                          <tr>
                            <th className="p-4">Event Title</th>
                            <th className="p-4">Category</th>
                            <th className="p-4">Schedule</th>
                            <th className="p-4">Venue</th>
                            <th className="p-4">Fee (₹)</th>
                            <th className="p-4">Slots Filled</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/60">
                          {filteredEvents.map(event => {
                            const fillPercent = Math.round((event.registeredCount / (event.maxParticipants || 1)) * 100);

                            return (
                              <tr key={event.id} className="hover:bg-zinc-900/50 transition-colors">
                                <td className="p-4 font-black text-white text-sm">
                                  {event.title}
                                </td>
                                <td className="p-4">
                                  <span className={`px-2.5 py-0.5 rounded text-[9px] font-black uppercase ${
                                    event.category === 'sports' ? 'badge-emerald' : 'badge-gold'
                                  }`}>
                                    {event.category}
                                  </span>
                                </td>
                                <td className="p-4 text-zinc-300 font-medium">Day {event.day} ({event.date})</td>
                                <td className="p-4 text-zinc-300 font-medium">{event.venue}</td>
                                <td className="p-4 text-brand-gold font-mono font-bold">₹{event.price ?? 150}</td>
                                <td className="p-4">
                                  <div className="space-y-1 min-w-[120px]">
                                    <span className="text-[11px] font-mono font-bold text-white block">
                                      {event.registeredCount} / {event.maxParticipants} ({fillPercent}%)
                                    </span>
                                    <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                                      <div className="h-full bg-amber-400 rounded-full" style={{ width: `${Math.min(fillPercent, 100)}%` }} />
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4">
                                  <button
                                    onClick={() => handleToggleEventLock(event)}
                                    className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition-colors admin-focus ${
                                      event.isLocked ? 'badge-rose' : 'badge-emerald'
                                    }`}
                                  >
                                    {event.isLocked ? 'Locked' : 'Active'}
                                  </button>
                                </td>
                                <td className="p-4 text-right space-x-2">
                                  <button
                                    onClick={() => router.push(`/admin/events/${event.id}/participants`)}
                                    className="px-2.5 py-1 bg-amber-500/10 text-brand-gold border border-brand-gold/30 rounded text-xs font-bold hover:bg-amber-500/20 admin-focus"
                                  >
                                    Participants
                                  </button>
                                  <button
                                    onClick={() => handleOpenEditEvent(event)}
                                    className="px-2.5 py-1 bg-zinc-800 text-white rounded text-xs font-bold hover:bg-zinc-700 admin-focus"
                                  >
                                    Edit
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* TAB 2: CLUBS & REVENUE SPLIT (RAZORPAY) */}
            {activeTab === 'clubs' && (
              <div id="panel-clubs" role="tabpanel" aria-labelledby="tab-clubs" className="space-y-6 animate-fadeIn">
                
                {/* Master Financial Banner */}
                <div className="bg-gradient-to-br from-[#121820] via-[#0d1016] to-[#07080a] border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
                  
                  <div className="absolute top-0 right-0 w-[400px] h-[300px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10 space-y-6">
                    
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-zinc-800/80 pb-6">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xl shadow-[0_0_25px_rgba(16,185,129,0.3)]">
                            <CreditCardIcon className="w-6 h-6 text-emerald-400" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h2 className="text-2xl font-black uppercase text-white tracking-tight font-outfit">
                                Clubs Revenue &amp; Razorpay Money Split
                              </h2>
                              <span className="badge-emerald text-[10px] font-black uppercase px-3 py-1 rounded-full flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Route Active
                              </span>
                            </div>
                            <p className="text-xs text-zinc-300 font-medium mt-0.5">
                              Automated 80% Club Disbursal &amp; 20% Central Fest Operations Fund breakdown.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-[#090b0e] border border-emerald-500/30 rounded-2xl p-4 sm:p-5 flex items-center gap-5 shadow-xl">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-black flex items-center justify-center text-2xl font-black shadow-[0_0_25px_rgba(16,185,129,0.4)]">
                          ₹
                        </div>
                        <div>
                          <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Total Gross Fest Revenue</span>
                          <span className="text-3xl font-black text-white tracking-tight font-outfit">₹{totalRevenue.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      
                      <div className="bg-[#0a0c10] border border-zinc-800/80 rounded-2xl p-4 space-y-1">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Currency &amp; Mode</span>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-black text-white font-outfit">INR (₹)</span>
                          <span className="text-[10px] bg-blue-950 text-blue-300 border border-blue-800 px-2 py-0.5 rounded-full font-bold">Standard UPI</span>
                        </div>
                        <p className="text-[10px] text-zinc-400">Razorpay Payment Gateways</p>
                      </div>

                      <div className="bg-[#0a0c10] border border-zinc-800/80 rounded-2xl p-4 space-y-1">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Est. 80% Clubs Allocation</span>
                        <div className="text-xl font-black text-emerald-400 font-outfit">
                          ₹{Math.round(totalRevenue * 0.8).toLocaleString('en-IN')}
                        </div>
                        <p className="text-[10px] text-zinc-400 font-medium">Direct to club sub-accounts</p>
                      </div>

                      <div className="bg-[#0a0c10] border border-zinc-800/80 rounded-2xl p-4 space-y-1">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Est. 20% Fest Central Fund</span>
                        <div className="text-xl font-black text-brand-gold font-outfit">
                          ₹{Math.round(totalRevenue * 0.2).toLocaleString('en-IN')}
                        </div>
                        <p className="text-[10px] text-zinc-400 font-medium">Central fest operations pool</p>
                      </div>

                      <div className="bg-[#0a0c10] border border-zinc-800/80 rounded-2xl p-4 space-y-1">
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block">Splitting Engine</span>
                        <div className="text-sm font-black text-amber-400">Razorpay Route (API)</div>
                        <p className="text-[10px] text-zinc-400">Sub-merchant payouts ready</p>
                      </div>

                    </div>

                  </div>
                </div>

                {/* Club Cards Grid */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <div>
                      <h3 className="text-lg font-black uppercase text-white tracking-tight flex items-center gap-2 font-outfit">
                        <BuildingLibraryIcon className="w-5 h-5 text-emerald-400" />
                        <span>Festival Department Collections</span>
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
                          className="admin-card admin-card-hover rounded-3xl p-6 space-y-5 flex flex-col justify-between group"
                        >
                          <div className="space-y-4">
                            
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-700/80 group-hover:border-emerald-500/50 flex items-center justify-center text-2xl transition-all shadow-md">
                                  {club.icon}
                                </div>
                                <div>
                                  <h4 className="font-black text-white text-base group-hover:text-emerald-400 transition-colors font-outfit">
                                    {club.name}
                                  </h4>
                                  <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-wider">
                                    {club.category}
                                  </span>
                                </div>
                              </div>

                              <span className="badge-emerald text-[10px] font-black px-2.5 py-1 rounded-full font-mono">
                                ₹{clubGross.toLocaleString('en-IN')}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-2">
                              <div className="bg-[#07080a] border border-zinc-800/80 rounded-xl p-3">
                                <span className="text-[10px] text-zinc-400 font-bold block uppercase">Active Events</span>
                                <span className="text-base font-black text-white">{club.events.length}</span>
                              </div>

                              <div className="bg-[#07080a] border border-zinc-800/80 rounded-xl p-3">
                                <span className="text-[10px] text-zinc-400 font-bold block uppercase">Paid Slots</span>
                                <span className="text-base font-black text-amber-400 font-mono">{clubRegistrants}</span>
                              </div>
                            </div>

                            <div className="space-y-1.5 pt-1">
                              <div className="flex justify-between text-[11px] font-bold">
                                <span className="text-zinc-400">Share of Fest Revenue</span>
                                <span className="text-emerald-400 font-mono">{percentOfTotal}%</span>
                              </div>
                              <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                                <div 
                                  className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-500"
                                  style={{ width: `${percentOfTotal}%` }}
                                />
                              </div>
                            </div>

                            <div className="bg-[#090b0e] border border-zinc-800/80 rounded-2xl p-3.5 space-y-2 text-xs">
                              <div className="flex justify-between items-center">
                                <span className="text-zinc-300 text-[11px]">Est. 80% Club Share:</span>
                                <span className="font-black text-emerald-400 text-sm font-mono">₹{clubShare.toLocaleString('en-IN')}</span>
                              </div>
                              <div className="flex justify-between items-center border-t border-zinc-800/60 pt-2">
                                <span className="text-zinc-300 text-[11px]">Est. 20% Central Pool:</span>
                                <span className="font-black text-brand-gold text-sm font-mono">₹{centralShare.toLocaleString('en-IN')}</span>
                              </div>
                            </div>

                          </div>

                          <div className="flex justify-between items-center text-[10px] text-zinc-400 font-bold pt-2 border-t border-zinc-800/60">
                            <span>Sub-merchant Account</span>
                            <span className="text-emerald-400 flex items-center gap-1">
                              <CreditCardIcon className="w-3 h-3 text-emerald-400" />
                              <span>Route Connected</span>
                            </span>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Financial Table */}
                <div className="admin-card rounded-3xl overflow-hidden shadow-2xl">
                  <div className="p-5 border-b border-zinc-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h3 className="font-black text-white uppercase text-base tracking-tight flex items-center gap-2 font-outfit">
                        <CreditCardIcon className="w-5 h-5 text-emerald-400" />
                        <span>Master Financial Allocation Summary</span>
                      </h3>
                      <p className="text-xs text-zinc-400">Complete breakdown of all event revenue and split percentages</p>
                    </div>

                    <span className="bg-zinc-900 border border-zinc-800 text-zinc-300 px-3 py-1 rounded-xl text-xs font-bold">
                      Split Ratio: 80% Club / 20% Fest
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#0e0f14] border-b border-zinc-800 text-zinc-300 font-bold uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-3.5 whitespace-nowrap">Club Name</th>
                          <th className="px-4 py-3.5 whitespace-nowrap">Domain</th>
                          <th className="px-4 py-3.5 whitespace-nowrap">Events</th>
                          <th className="px-4 py-3.5 whitespace-nowrap">Registrants</th>
                          <th className="px-4 py-3.5 whitespace-nowrap">Gross Collection (₹)</th>
                          <th className="px-4 py-3.5 whitespace-nowrap">Club Share 80% (₹)</th>
                          <th className="px-4 py-3.5 whitespace-nowrap">Fest Pool 20% (₹)</th>
                          <th className="px-4 py-3.5 text-right whitespace-nowrap">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60">
                        {clubsList.map(club => {
                          const clubGross = club.events.reduce((sum, e) => sum + ((e.price || 0) * e.registeredCount), 0);
                          const clubRegistrants = club.events.reduce((sum, e) => sum + e.registeredCount, 0);
                          const clubShare = Math.round(clubGross * 0.8);
                          const centralShare = Math.round(clubGross * 0.2);

                          return (
                            <tr key={club.id} className="hover:bg-zinc-900/40 transition-colors">
                              <td className="px-4 py-3 font-black text-white text-xs whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <span className="text-base">{club.icon}</span>
                                  <span>{club.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-zinc-900 text-zinc-300 border border-zinc-800">
                                  {club.category}
                                </span>
                              </td>
                              <td className="px-4 py-3 font-bold text-white text-xs whitespace-nowrap">
                                {club.events.length} Events
                              </td>
                              <td className="px-4 py-3 font-bold text-amber-400 text-xs whitespace-nowrap font-mono">
                                {clubRegistrants} Students
                              </td>
                              <td className="px-4 py-3 font-black text-emerald-400 text-sm whitespace-nowrap font-mono">
                                ₹{clubGross.toLocaleString('en-IN')}
                              </td>
                              <td className="px-4 py-3 font-bold text-emerald-300 text-xs whitespace-nowrap font-mono">
                                ₹{clubShare.toLocaleString('en-IN')}
                              </td>
                              <td className="px-4 py-3 font-bold text-brand-gold text-xs whitespace-nowrap font-mono">
                                ₹{centralShare.toLocaleString('en-IN')}
                              </td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <span className="badge-emerald px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase inline-flex items-center gap-1">
                                  <CreditCardIcon className="w-3 h-3 text-emerald-400" />
                                  <span>READY</span>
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
              <div id="panel-students" role="tabpanel" aria-labelledby="tab-students" className="space-y-4 animate-fadeIn">
                
                {/* Header & Filter */}
                <div className="admin-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={studentSearch}
                    onChange={e => setStudentSearch(e.target.value)}
                    placeholder="Search student by name, roll no, email, or branch... (Press '/' to focus)"
                    className="admin-input rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 flex-1 max-w-md admin-focus"
                  />

                  <button
                    onClick={exportStudentsCSV}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 admin-focus"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    <span>Export Students List (Excel)</span>
                  </button>
                </div>

                {/* Students Table */}
                <div className="admin-card rounded-2xl overflow-hidden shadow-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#0e0f14] border-b border-zinc-800 text-zinc-300 font-bold uppercase tracking-wider">
                        <tr>
                          <th className="p-4">Student Name</th>
                          <th className="p-4">Roll No</th>
                          <th className="p-4">Branch</th>
                          <th className="p-4">Email Address</th>
                          <th className="p-4">Phone No</th>
                          <th className="p-4">User Password</th>
                          <th className="p-4">Events</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60 font-sans">
                        {filteredStudents.map(student => {
                          const isPwdVisible = !!visiblePasswords[student.email];

                          return (
                            <tr key={student.email} className="hover:bg-zinc-900/40 transition-colors">
                              <td className="p-4 font-black text-white text-sm">
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-full bg-brand-gold/20 text-brand-gold border border-brand-gold/40 flex items-center justify-center font-black text-xs">
                                    {student.fullName.charAt(0)}
                                  </div>
                                  <span>{student.fullName}</span>
                                </div>
                              </td>
                              <td className="p-4 font-bold text-zinc-300 uppercase font-mono">{student.rollNo}</td>
                              <td className="p-4">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-zinc-900 text-zinc-300 border border-zinc-800">
                                  {student.branch}
                                </span>
                              </td>
                              <td className="p-4 text-zinc-300 font-mono text-[11px]">{student.email}</td>
                              <td className="p-4 text-amber-400 font-bold font-mono">{student.phoneNo || 'N/A'}</td>
                              
                              {/* Password Cell */}
                              <td className="p-4">
                                <div className="flex items-center gap-2 font-mono">
                                  <span className="text-amber-400 font-bold select-all bg-black/50 px-2 py-1 rounded border border-zinc-800 text-[11px]">
                                    {isPwdVisible ? (student.password || 'N/A') : '••••••••'}
                                  </span>
                                  <button
                                    onClick={() => togglePasswordVisibility(student.email)}
                                    className="p-1.5 rounded text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-800 text-[10px] flex items-center gap-1 font-sans admin-focus"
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
                                  className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white font-bold rounded-lg transition-colors border border-zinc-800 text-xs flex items-center gap-1.5 ml-auto admin-focus"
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
                            <td colSpan={8} className="p-8 text-center text-zinc-400 font-medium">
                              No students found matching current search query.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 4: EVENT REGISTRATIONS BREAKDOWN */}
            {activeTab === 'registrations' && (
              <div id="panel-registrations" role="tabpanel" aria-labelledby="tab-registrations" className="space-y-4 animate-fadeIn">
                
                <div className="admin-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
                  <div className="flex items-center gap-3 flex-1 max-w-md">
                    <label htmlFor="select-event-breakdown" className="text-xs text-zinc-300 font-bold uppercase whitespace-nowrap">Select Event:</label>
                    <select
                      id="select-event-breakdown"
                      value={selectedEventId}
                      onChange={e => setSelectedEventId(e.target.value)}
                      className="admin-input rounded-xl px-4 py-2.5 text-xs text-white font-bold w-full admin-focus"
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
                    className="px-5 py-2.5 bg-gradient-to-r from-brand-gold to-amber-500 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 admin-focus"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    <span>Export Event CSV</span>
                  </button>
                </div>

                {selectedEventId && (
                  <div className="admin-card rounded-2xl overflow-hidden shadow-xl p-4 space-y-4">
                    
                    {(() => {
                      const ev = events.find(e => e.id === selectedEventId);
                      if (!ev) return null;
                      const registrants = users.filter(u => u.registeredEvents?.includes(ev.id));

                      return (
                        <>
                          <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
                            <div>
                              <h3 className="text-lg font-black text-white font-outfit">{ev.title}</h3>
                              <p className="text-xs text-zinc-400 font-medium flex items-center gap-2 mt-0.5">
                                <span className="flex items-center gap-1"><MapPinIcon className="w-3 h-3 text-brand-gold" /> {ev.venue}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><ClockIcon className="w-3 h-3 text-brand-gold" /> {ev.time}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><CalendarIcon className="w-3 h-3 text-brand-gold" /> Day {ev.day}</span>
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="text-base font-black text-brand-gold font-mono">{registrants.length}</span>
                              <span className="text-xs text-zinc-400"> / {ev.maxParticipants} Registered</span>
                            </div>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-[#0e0f14] border-b border-zinc-800 text-zinc-300 font-bold uppercase tracking-wider">
                                <tr>
                                  <th className="p-3">Student Name</th>
                                  <th className="p-3">Roll No</th>
                                  <th className="p-3">Branch</th>
                                  <th className="p-3">Email</th>
                                  <th className="p-3">Phone</th>
                                  <th className="p-3">Teammates</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-zinc-800/60 font-sans">
                                {registrants.map(u => {
                                  const detail = u.registrationDetails?.[ev.id];

                                  return (
                                    <tr key={u.email} className="hover:bg-zinc-900/40">
                                      <td className="p-3 font-bold text-white">{u.fullName}</td>
                                      <td className="p-3 text-amber-400 font-mono font-bold uppercase">{u.rollNo}</td>
                                      <td className="p-3 text-zinc-300 uppercase">{u.branch}</td>
                                      <td className="p-3 text-zinc-300 font-mono text-[11px]">{u.email}</td>
                                      <td className="p-3 text-emerald-400 font-mono font-bold">{detail?.phoneNo || u.phoneNo || 'N/A'}</td>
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
                                          <span className="text-zinc-400 italic">None (Solo)</span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}

                                {registrants.length === 0 && (
                                  <tr>
                                    <td colSpan={6} className="p-8 text-center text-zinc-400 font-medium">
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
            <div className="col-span-1 flex justify-center sticky top-20 pt-2 z-10">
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

      {/* STUDENT PROFILE EDIT MODAL */}
      {selectedStudentForEdit && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-student-modal-title"
        >
          <div className="bg-[#101218] border border-zinc-700/80 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 relative shadow-2xl my-8 animate-slideUp">
            
            <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
              <div>
                <h2 id="edit-student-modal-title" className="text-xl font-black text-white uppercase tracking-tight font-outfit">
                  Edit Student Profile
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Update student info, roll number, phone, and password.
                </p>
              </div>

              <button
                onClick={() => setSelectedStudentForEdit(null)}
                aria-label="Close edit student modal"
                className="w-9 h-9 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-400 hover:text-white text-lg font-bold admin-focus"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStudentEdit} className="space-y-4 text-xs">
              <div>
                <label htmlFor="edit-email-input" className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                  Google Email Address (Permanent Key)
                </label>
                <input
                  id="edit-email-input"
                  type="email"
                  value={selectedStudentForEdit.email}
                  disabled
                  className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-400 text-xs font-mono cursor-not-allowed"
                />
              </div>

              <div>
                <label htmlFor="edit-fullname-input" className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                  Full Name *
                </label>
                <input
                  id="edit-fullname-input"
                  type="text"
                  value={editFullName}
                  onChange={e => setEditFullName(e.target.value)}
                  className="admin-input rounded-xl px-4 py-2.5 text-white text-xs font-bold w-full admin-focus"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-rollno-input" className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                    Roll Number *
                  </label>
                  <input
                    id="edit-rollno-input"
                    type="text"
                    value={editRollNo}
                    onChange={e => setEditRollNo(e.target.value)}
                    className="admin-input rounded-xl px-4 py-2.5 text-amber-400 text-xs font-mono uppercase font-bold w-full admin-focus"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="edit-branch-input" className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                    Branch / Dept *
                  </label>
                  <input
                    id="edit-branch-input"
                    type="text"
                    value={editBranch}
                    onChange={e => setEditBranch(e.target.value)}
                    className="admin-input rounded-xl px-4 py-2.5 text-white text-xs font-bold uppercase w-full admin-focus"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-phone-input" className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                    Phone Number
                  </label>
                  <input
                    id="edit-phone-input"
                    type="text"
                    value={editPhoneNo}
                    onChange={e => setEditPhoneNo(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="admin-input rounded-xl px-4 py-2.5 text-emerald-400 text-xs font-mono font-bold w-full admin-focus"
                  />
                </div>

                <div>
                  <label htmlFor="edit-password-input" className="text-zinc-300 font-bold uppercase tracking-wider block mb-1">
                    User Password
                  </label>
                  <input
                    id="edit-password-input"
                    type="text"
                    value={editPassword}
                    onChange={e => setEditPassword(e.target.value)}
                    placeholder="User password"
                    className="admin-input rounded-xl px-4 py-2.5 text-amber-400 text-xs font-mono font-bold w-full admin-focus"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setSelectedStudentForEdit(null)}
                  className="flex-1 py-3 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white font-bold rounded-xl text-xs uppercase tracking-wider admin-focus"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingStudent}
                  className="flex-1 py-3 bg-gradient-to-r from-brand-gold to-amber-500 text-black font-black rounded-xl text-xs uppercase tracking-wider shadow-lg transition-all active:scale-95 admin-focus"
                >
                  {savingStudent ? 'Saving...' : 'Save Student Profile'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Create / Edit Event Modal */}
      <AdminEventModal
        isOpen={isModalOpen}
        eventToEdit={editingEvent}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchAdminData()}
      />

      {/* Time Slots Management Modal */}
      <AdminSlotModal
        isOpen={isSlotModalOpen}
        event={selectedEventForSlots}
        onClose={() => setIsSlotModalOpen(false)}
        onSuccess={() => fetchAdminData()}
      />

    </div>
  );
}
