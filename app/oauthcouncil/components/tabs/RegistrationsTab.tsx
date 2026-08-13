'use client';

import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import EmptyState from '../shared/EmptyState';
import RegistrationTable from '../registrations/RegistrationTable';
import EditStudentModal from '../students/EditStudentModal';
import {
  exportSingleEventExcel,
  exportSingleEventPDF,
  exportAllEventsExcel,
  exportAllEventsPDF,
} from '../../lib/adminCsv';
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

        <div className="flex flex-wrap items-center gap-2">
          {events.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => exportAllEventsExcel(events, users)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-black uppercase tracking-wider text-emerald-400 transition-colors hover:bg-emerald-500/20"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> All Events Excel
              </button>

              <button
                type="button"
                onClick={() => exportAllEventsPDF(events, users)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs font-black uppercase tracking-wider text-sky-400 transition-colors hover:bg-sky-500/20"
              >
                <FileText className="h-3.5 w-3.5" /> All Events PDF
              </button>
            </>
          )}

          {selected && (
            <>
              <button
                type="button"
                onClick={() => exportSingleEventExcel(selected, users)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-black uppercase tracking-wider text-black shadow-md transition-colors hover:bg-emerald-400"
              >
                <Download className="h-3.5 w-3.5" /> Event Excel
              </button>

              <button
                type="button"
                onClick={() => exportSingleEventPDF(selected, users)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-black uppercase tracking-wider text-black shadow-md transition-colors hover:bg-sky-400"
              >
                <Download className="h-3.5 w-3.5" /> Event PDF
              </button>
            </>
          )}
        </div>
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