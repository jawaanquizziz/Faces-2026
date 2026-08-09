'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import EmptyState from '../shared/EmptyState';
import RegistrationTable from '../registrations/RegistrationTable';
import EditStudentModal from '../students/EditStudentModal';
import { exportEventRegistrationsCSV } from '../../lib/adminCsv';
import { updateStudent, type StudentUpdatePayload } from '../../lib/adminData';
import type { EventItem, UserSession } from '../../lib/adminTypes';

interface RegistrationsTabProps {
  events: EventItem[];
  users: UserSession[];
  onRefresh?: () => void;
}

/** Event picker + per-event roster. The selected event defaults to the first
 *  one that exists in the list. */
export default function RegistrationsTab({
  events,
  users,
  onRefresh,
}: RegistrationsTabProps) {
  const [selectedId, setSelectedId] = useState<string>('');
  const [editingStudent, setEditingStudent] = useState<UserSession | null>(null);

  useEffect(() => {
    if (!selectedId && events.length > 0) {
      setSelectedId(events[0].id);
    }
  }, [events, selectedId]);

  const selected = events.find(e => e.id === selectedId) ?? null;

  const handleSaveStudent = async (payload: StudentUpdatePayload) => {
    await updateStudent(payload);
    setEditingStudent(null);
    if (onRefresh) onRefresh();
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <label
            htmlFor="registration-event-picker"
            className="text-xs font-bold uppercase tracking-wider text-zinc-300"
          >
            Event
          </label>
          <select
            id="registration-event-picker"
            value={selectedId}
            onChange={e => setSelectedId(e.target.value)}
            disabled={events.length === 0}
            className="rounded-lg border border-white/[0.08] bg-[#0a0b10] px-3 py-2 text-xs font-bold text-white focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/30 disabled:opacity-50"
          >
            {events.length === 0 && (
              <option value="">No events available</option>
            )}
            {events.map(event => (
              <option key={event.id} value={event.id}>
                [{event.category.toUpperCase()}] {event.title} (
                {event.registeredCount}/{event.maxParticipants})
              </option>
            ))}
          </select>
        </div>

        {selected && (
          <button
            type="button"
            onClick={() => exportEventRegistrationsCSV(selected, users)}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#E99C05] to-amber-500 px-4 py-2 text-xs font-black uppercase tracking-wider text-black shadow-[0_8px_20px_-10px_rgba(233,156,5,0.5)] transition-colors hover:from-amber-400 hover:to-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60"
          >
            <Download className="h-4 w-4" /> Export event CSV
          </button>
        )}
      </div>

      {/* Table */}
      {selected ? (
        <RegistrationTable
          event={selected}
          users={users}
          onEditStudent={setEditingStudent}
        />
      ) : (
        <EmptyState
          title="No events to inspect"
          description="Create at least one event in the Events tab before viewing registrations."
        />
      )}

      <EditStudentModal
        student={editingStudent}
        onClose={() => setEditingStudent(null)}
        onSave={handleSaveStudent}
      />
    </div>
  );
}