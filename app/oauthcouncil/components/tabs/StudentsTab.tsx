'use client';

import { useState } from 'react';
import { Download, Search } from 'lucide-react';
import EmptyState from '../shared/EmptyState';
import StudentRow from '../students/StudentRow';
import EditStudentModal from '../students/EditStudentModal';
import {
  deleteStudent,
  updateStudent,
  type StudentUpdatePayload,
} from '../../lib/adminData';
import { exportStudentsCSV } from '../../lib/adminCsv';
import { filterStudents } from '../../lib/adminFilters';
import type { StudentFilters, UserSession } from '../../lib/adminTypes';

interface StudentsTabProps {
  users: UserSession[];
  onRefresh: () => void;
}

/** Search + table of every registered student. Edit and delete are wired
 *  through EditStudentModal and the deleteStudent API helper. */
export default function StudentsTab({ users, onRefresh }: StudentsTabProps) {
  const [filters, setFilters] = useState<StudentFilters>({ search: '' });
  const [editing, setEditing] = useState<UserSession | null>(null);

  const visible = filterStudents(users, filters);

  const handleDelete = async (student: UserSession) => {
    if (
      !window.confirm(
        `Delete "${student.fullName}" (${student.rollNo})? This permanently removes their profile and registration records.`,
      )
    ) {
      return;
    }
    try {
      await deleteStudent(student.email, student.rollNo);
      onRefresh();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : 'Failed to delete student.',
      );
    }
  };

  const handleSave = async (payload: StudentUpdatePayload) => {
    await updateStudent(payload);
    setEditing(null);
    onRefresh();
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={filters.search}
            onChange={e => setFilters({ search: e.target.value })}
            placeholder="Search by name, roll, email or branch…"
            className="w-full rounded-lg border border-white/[0.08] bg-[#0a0b10] py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/30"
          />
        </div>
        <button
          type="button"
          onClick={() => exportStudentsCSV(users)}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-400 px-4 py-2 text-xs font-black uppercase tracking-wider text-black shadow-[0_8px_20px_-10px_rgba(16,185,129,0.5)] transition-colors hover:from-emerald-400 hover:to-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
        >
          <Download className="h-4 w-4" /> Export students
        </button>
      </div>

      {/* Table */}
      {visible.length === 0 ? (
        <EmptyState
          icon={<Search className="h-4 w-4" />}
          title="No students found"
          description="Try clearing your search query."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.06] bg-[#11131a]/80">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Roll</th>
                <th className="px-4 py-3 font-semibold">Branch</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">Password</th>
                <th className="px-4 py-3 font-semibold">Events</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {visible.map(student => (
                <StudentRow
                  key={student.email}
                  student={student}
                  onEdit={setEditing}
                  onDelete={handleDelete}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EditStudentModal
        student={editing}
        onClose={() => setEditing(null)}
        onSave={handleSave}
      />
    </div>
  );
}