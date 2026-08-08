'use client';

import { useState } from 'react';
import { Pencil, Eye, EyeOff, Trash2, Download } from 'lucide-react';
import IconButton from '../shared/IconButton';
import type { UserSession } from '../../lib/adminTypes';

interface StudentRowProps {
  student: UserSession;
  onEdit: (student: UserSession) => void;
  onDelete: (student: UserSession) => void;
}

/** One row in the Students tab table. Manages its own password visibility. */
export default function StudentRow({
  student,
  onEdit,
  onDelete,
}: StudentRowProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <tr className="transition-colors hover:bg-white/[0.02]">
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-full border border-[#E99C05]/40 bg-[#E99C05]/15 text-xs font-black text-[#F59E0B]">
            {student.fullName.charAt(0).toUpperCase()}
          </div>
          <span className="font-bold text-white">{student.fullName}</span>
        </div>
      </td>
      <td className="px-4 py-3 font-mono font-bold uppercase text-zinc-300">
        {student.rollNo}
      </td>
      <td className="px-4 py-3">
        <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase text-zinc-300">
          {student.branch}
        </span>
      </td>
      <td className="px-4 py-3 font-mono text-[11px] text-zinc-300">
        {student.email}
      </td>
      <td className="px-4 py-3 font-mono font-bold text-amber-300">
        {student.phoneNo || '—'}
      </td>
      <td className="px-4 py-3">
        <div className="inline-flex items-center gap-2 font-mono">
          <span className="rounded-md border border-white/[0.08] bg-[#0a0b10] px-2 py-1 text-[11px] font-bold text-amber-300">
            {showPassword ? student.password || '—' : '••••••••'}
          </span>
          <button
            type="button"
            onClick={() => setShowPassword(v => !v)}
            className="grid h-6 w-6 place-items-center rounded border border-white/[0.08] bg-white/[0.04] text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60"
            aria-label={
              showPassword
                ? `Hide ${student.fullName}'s password`
                : `Show ${student.fullName}'s password`
            }
          >
            {showPassword ? (
              <EyeOff className="h-3 w-3" />
            ) : (
              <Eye className="h-3 w-3" />
            )}
          </button>
        </div>
      </td>
      <td className="px-4 py-3 font-bold text-[#F59E0B]">
        {student.registeredEvents?.length ?? 0}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="inline-flex gap-1.5">
          <IconButton
            icon={<Pencil className="h-3 w-3" />}
            label="Edit"
            tone="zinc"
            onClick={() => onEdit(student)}
            ariaLabel={`Edit ${student.fullName}`}
          />
          <IconButton
            icon={<Trash2 className="h-3 w-3" />}
            tone="rose"
            onClick={() => onDelete(student)}
            ariaLabel={`Delete ${student.fullName}`}
          />
        </div>
      </td>
    </tr>
  );
}