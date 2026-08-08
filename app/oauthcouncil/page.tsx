'use client';

import { useCallback, useEffect, useState } from 'react';
import AdminEventModal from '../components/AdminEventModal';
import AdminSlotModal from '../components/AdminSlotModal';
import AdminHeader from './components/AdminHeader';
import AdminLoginGate from './components/AdminLoginGate';
import AdminTabs from './components/AdminTabs';
import KpiGrid from './components/KpiGrid';
import ClubsTab from './components/tabs/ClubsTab';
import EventsTab from './components/tabs/EventsTab';
import RegistrationsTab from './components/tabs/RegistrationsTab';
import StudentsTab from './components/tabs/StudentsTab';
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
    if (sessionStorage.getItem('faces_admin') === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [eventsData, usersData] = await Promise.all([
        fetchEvents(),
        fetchUsers(),
      ]);
      setEvents(eventsData);
      setUsers(usersData);
    } catch (err) {
      console.error('Failed to load admin data:', err);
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
    setIsAuthenticated(false);
  };

  // Close any open modal after a successful save by clearing state.
  const closeModals = () => {
    setCreateOpen(false);
    setEditingEvent(null);
    setSlotsFor(null);
  };

  if (!isAuthenticated) {
    return <AdminLoginGate onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0b10] font-sans text-white">
      <AdminHeader
        loading={loading}
        onRefresh={() => void refresh()}
        onLogout={handleLogout}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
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
          {activeTab === 'clubs' && <ClubsTab events={events} />}
          {activeTab === 'students' && (
            <StudentsTab users={users} onRefresh={() => void refresh()} />
          )}
          {activeTab === 'registrations' && (
            <RegistrationsTab events={events} users={users} />
          )}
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