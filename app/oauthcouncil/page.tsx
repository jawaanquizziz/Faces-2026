'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminEventModal from '../components/AdminEventModal';
import AdminSlotModal from '../components/AdminSlotModal';
import AdminHeader from './components/AdminHeader';
import AdminTabs from './components/AdminTabs';
import KpiGrid from './components/KpiGrid';
import EventsTab from './components/tabs/EventsTab';
import RegistrationsTab from './components/tabs/RegistrationsTab';
import StudentsTab from './components/tabs/StudentsTab';
import ClubsTab from './components/tabs/ClubsTab';
import SettingsTab from './components/tabs/SettingsTab';
import { fetchEvents, fetchUsers } from './lib/adminData';

import type {
  AdminTabId,
  EventItem,
  UserSession,
} from './lib/adminTypes';

/** Admin console. The page itself does nothing more than orchestrate the
 *  auth gate, KPI summary, tab navigation, and the two shared modals.
 *  Every visible section lives in its own component file. */
export default function AdminPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTabId>('events');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [users, setUsers] = useState<UserSession[]>([]);
  const [loading, setLoading] = useState(false);

  // Modal state lives here so the modals survive tab switches.
  const [createOpen, setCreateOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [slotsFor, setSlotsFor] = useState<EventItem | null>(null);

  // Restore session on mount.
  useEffect(() => {
    const isLocalAuth = sessionStorage.getItem('faces_admin') === 'true';
    if (isLocalAuth) {
      setIsAuthenticated(true);
    } else {
      router.push('/auth');
    }
  }, [router]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [eventsData, usersData] = await Promise.all([
        fetchEvents(),
        fetchUsers(),
      ]);
      setEvents(eventsData);
      setUsers(usersData);
    } catch (err: any) {
      console.error('Failed to load admin data:', err);
      if (err?.message === 'UNAUTHORIZED_ADMIN') {
        sessionStorage.removeItem('faces_admin');
        setIsAuthenticated(false);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial data load when authenticated.
  useEffect(() => {
    if (isAuthenticated) {
      void refresh();
    }
  }, [isAuthenticated, refresh]);

  const handleLogout = () => {
    sessionStorage.removeItem('faces_admin');
    router.push('/');
  };

  // Close any open modal after a successful save by clearing state.
  const closeModals = () => {
    setCreateOpen(false);
    setEditingEvent(null);
    setSlotsFor(null);
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#07080a] font-sans text-white relative selection:bg-brand-gold selection:text-black">
      
      {/* Top Ambient Glow Gradient background - Reduced opacity */}
      <div 
        className="fixed top-0 left-0 right-0 h-[380px] pointer-events-none z-0 opacity-40"
        style={{
          background: 'radial-gradient(circle at 50% -10%, rgba(233, 156, 5, 0.3) 0%, rgba(200, 130, 0, 0.1) 45%, transparent 75%)'
        }}
      />

      <AdminHeader
        loading={loading}
        onRefresh={() => void refresh()}
        onLogout={handleLogout}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 relative z-10">
        <KpiGrid events={events} users={users} />

        <AdminTabs
          active={activeTab}
          onChange={setActiveTab}
          counts={{ events: events.length, students: users.length }}
        />

        <section role="tabpanel" aria-label={activeTab}>
          {activeTab === 'events' && (
            <EventsTab
              events={events}
              users={users}
              onRefresh={() => void refresh()}
              onCreateEvent={() => setCreateOpen(true)}
              onEditEvent={event => setEditingEvent(event)}
              onManageSlots={event => setSlotsFor(event)}
            />
          )}

          {activeTab === 'students' && (
            <StudentsTab users={users} onRefresh={() => void refresh()} />
          )}
          {activeTab === 'registrations' && (
            <RegistrationsTab events={events} users={users} onRefresh={() => void refresh()} />
          )}
          {activeTab === 'clubs' && <ClubsTab events={events} users={users} />}
          {activeTab === 'settings' && <SettingsTab />}

        </section>
      </main>

      {/* Shared modals. Stay mounted across tab switches; visibility is
          driven by the state above. */}
      <AdminEventModal
        isOpen={createOpen || editingEvent !== null}
        eventToEdit={editingEvent}
        onClose={closeModals}
        onSuccess={() => {
          closeModals();
          void refresh();
        }}
      />

      <AdminSlotModal
        isOpen={slotsFor !== null}
        event={slotsFor}
        onClose={closeModals}
        onSuccess={() => {
          closeModals();
          void refresh();
        }}
      />
    </div>
  );
}