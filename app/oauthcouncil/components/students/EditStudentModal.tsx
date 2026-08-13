'use client';

import { useEffect, useState } from 'react';
import Modal from '../modals/Modal';
import { Save, X } from 'lucide-react';
import type { StudentUpdatePayload } from '../../lib/adminData';
import type { UserSession } from '../../lib/adminTypes';

interface EditStudentModalProps {
  student: UserSession | null;
  onClose: () => void;
  onSave: (payload: StudentUpdatePayload) => Promise<void>;
}

/** Edit modal for a single student profile. Driven by the parent — we just
 *  maintain a small local form. */
export default function EditStudentModal({
  student,
  onClose,
  onSave,
}: EditStudentModalProps) {
  const [fullName, setFullName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [branch, setBranch] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (student) {
      setFullName(student.fullName ?? '');
      setRollNo(student.rollNo ?? '');
      setBranch(student.branch ?? '');
      setPhoneNo(student.phoneNo ?? '');
      setPassword(student.password ?? '');
      setError(null);
    }
  }, [student]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({
        email: student.email,
        fullName,
        rollNo,
        branch,
        phoneNo,
        password,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update student.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={!!student}
      onClose={onClose}
      title="Edit student profile"
      subtitle={
        student
          ? `Updating ${student.email}`
          : undefined
      }
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60"
          >
            <X className="h-4 w-4" /> Cancel
          </button>
          <button
            type="submit"
            form="edit-student-form"
            disabled={saving}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#E99C05] to-amber-500 px-3 py-2.5 text-xs font-black uppercase tracking-wider text-black shadow-[0_8px_25px_-12px_rgba(233,156,5,0.5)] transition-colors hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60"
          >
            <Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save changes'}
          </button>
        </>
      }
    >
      <form
        id="edit-student-form"
        onSubmit={handleSubmit}
        className="space-y-4 text-xs"
      >
        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 font-bold text-rose-300">
            {error}
          </div>
        )}

        {/* Quick Email Trigger Actions */}
        {student && (
          <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 space-y-2">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-300">
              ⚡ Admin Email Actions
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await fetch('/api/admin/users/send-email', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ rollNo: student.rollNo, emailType: 'credentials' }),
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Failed');
                    alert(`✅ ${data.message}`);
                  } catch (err: any) {
                    alert(`❌ ${err.message}`);
                  }
                }}
                className="flex-1 min-w-[140px] px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/20 text-amber-200 text-xs font-bold hover:bg-amber-500/30 transition-colors"
              >
                🔑 Send Credentials Email
              </button>

              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await fetch('/api/admin/users/send-email', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ rollNo: student.rollNo, emailType: 'registered_events' }),
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Failed');
                    alert(`✅ ${data.message}`);
                  } catch (err: any) {
                    alert(`❌ ${err.message}`);
                  }
                }}
                className="flex-1 min-w-[140px] px-3 py-1.5 rounded-lg border border-sky-500/40 bg-sky-500/20 text-sky-200 text-xs font-bold hover:bg-sky-500/30 transition-colors"
              >
                🎟️ Send Registered Events Email
              </button>
            </div>
          </div>
        )}

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Google email
          </label>
          <input
            type="email"
            value={student?.email ?? ''}
            disabled
            className="mt-1 w-full cursor-not-allowed rounded-lg border border-white/[0.08] bg-[#0a0b10] px-3 py-2 font-mono text-zinc-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
            Full name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            required
            className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#0a0b10] px-3 py-2 text-white focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/30"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Roll number
            </label>
            <input
              type="text"
              value={rollNo}
              onChange={e => setRollNo(e.target.value.toUpperCase())}
              required
              className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#0a0b10] px-3 py-2 font-mono font-bold text-amber-300 focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/30"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Branch
            </label>
            <select
              value={branch}
              onChange={e => setBranch(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#0a0b10] px-3 py-2 font-bold uppercase text-white focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/30 cursor-pointer"
            >
              <option value="" disabled className="bg-zinc-950 text-zinc-500">Select Branch</option>
              <option value="CSE/IT" className="bg-zinc-950 text-white">CSE/IT</option>
              <option value="COMPS" className="bg-zinc-950 text-white">COMPS</option>
              <option value="EXTC" className="bg-zinc-950 text-white">EXTC</option>
              <option value="ELEC" className="bg-zinc-950 text-white">ELEC</option>
              <option value="MECH" className="bg-zinc-950 text-white">MECH</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Phone
            </label>
            <input
              type="text"
              value={phoneNo}
              onChange={e => setPhoneNo(e.target.value)}
              placeholder="XXXXXXXXXX"
              className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#0a0b10] px-3 py-2 font-mono font-bold text-emerald-300 focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/30"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Password
            </label>
            <input
              type="text"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Account password"
              className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#0a0b10] px-3 py-2 font-mono font-bold text-amber-300 focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/30"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}