'use client';

import { useState } from 'react';
import { Key, RefreshCw, X, CheckCircle } from 'lucide-react';
import type { UserSession } from '../../lib/adminTypes';

interface AdminPasswordResetModalProps {
  student: UserSession | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AdminPasswordResetModal({
  student,
  onClose,
  onSuccess,
}: AdminPasswordResetModalProps) {
  const [newPassword, setNewPassword] = useState('');
  const [sendEmail, setSendEmail] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!student) return null;

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const nums = '0123456789';
    const specials = '!@#$%^&*';
    const randomChars = Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const randomNums = Array.from({ length: 3 }, () => nums[Math.floor(Math.random() * nums.length)]).join('');
    const randomSpecial = specials[Math.floor(Math.random() * specials.length)];
    setNewPassword(`Faces#${randomChars}${randomNums}${randomSpecial}`);
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!newPassword.trim()) {
      setError('New password cannot be empty.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/admin/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rollNo: student.rollNo,
          email: student.email,
          newPassword: newPassword.trim(),
          sendEmail,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to reset password.');
      }

      setSuccessMsg(data.message || `Password for ${student.fullName} updated successfully!`);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1200);
    } catch (err: any) {
      setError(err.message || 'Error updating password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-[#0d0e14] p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Key className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-tight font-outfit">
                Reset Student Password
              </h3>
              <p className="text-xs text-zinc-400 font-mono">
                {student.fullName} ({student.rollNo})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs font-bold flex items-center gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleReset} className="space-y-4 text-xs sm:text-sm">
          <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1 font-mono text-xs">
            <div className="flex justify-between text-zinc-400">
              <span>Email:</span>
              <span className="text-white font-bold">{student.email}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Branch:</span>
              <span className="text-amber-300 font-bold uppercase">{student.branch}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="new-password-input" className="block text-xs font-semibold uppercase text-zinc-300 font-mono">
                Set New Password *
              </label>
              <button
                type="button"
                onClick={generateRandomPassword}
                className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Generate Password</span>
              </button>
            </div>

            <input
              id="new-password-input"
              type="text"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="e.g. Faces#9281!"
              className="w-full bg-black/60 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white font-mono placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
              required
            />
            <p className="text-[10px] text-zinc-400">
              Password must be at least 5 chars with 1 uppercase letter, 1 number, and 1 special symbol.
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              id="send-email-checkbox"
              type="checkbox"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
              className="rounded border-zinc-700 bg-black/60 text-amber-500 focus:ring-amber-400"
            />
            <label htmlFor="send-email-checkbox" className="text-xs text-zinc-300 font-medium cursor-pointer">
              Send welcome/credentials notification email to student
            </label>
          </div>

          <div className="pt-2 flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !newPassword.trim()}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-xs font-black uppercase tracking-wider text-black transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              {loading ? 'Updating Password…' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
