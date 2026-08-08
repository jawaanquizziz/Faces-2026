'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ShieldCheck, ArrowRight } from 'lucide-react';
import { loginAdmin } from '../lib/adminData';

interface AdminLoginGateProps {
  onAuthenticated: () => void;
}

/** Auth screen for the admin console. Posts the passcode to
 *  /api/admin/login which checks the seeded admin profile in Supabase. */
export default function AdminLoginGate({
  onAuthenticated,
}: AdminLoginGateProps) {
  const router = useRouter();
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await loginAdmin(passcode);
      if (result.success) {
        sessionStorage.setItem('faces_admin', 'true');
        onAuthenticated();
      } else {
        setError(result.error || 'Invalid admin passcode.');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to authenticate admin.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0b10] px-4 font-sans text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#11131a]/90 p-8 shadow-2xl backdrop-blur-sm">
        <div className="space-y-6">
          <div className="space-y-3 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[#E99C05]/40 bg-gradient-to-br from-[#E99C05]/20 to-amber-600/10 text-[#E99C05] shadow-[0_0_30px_-6px_rgba(233,156,5,0.35)]">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black uppercase tracking-wider text-white">
                Admin Console
              </h1>
              <p className="mt-1 text-xs text-zinc-400">
                FACES 2026 operations & management
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-center text-xs font-bold text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-passcode"
                className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300"
              >
                Security Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                value={passcode}
                onChange={e => setPasscode(e.target.value)}
                placeholder="Enter admin passcode"
                autoComplete="off"
                required
                className="w-full rounded-xl border border-white/[0.08] bg-[#0a0b10] px-4 py-3 font-mono text-sm text-white placeholder-zinc-500 focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/30"
              />
              <p className="mt-1 text-[10px] text-zinc-500">
                Default seed:{' '}
                <code className="rounded border border-white/[0.08] bg-[#0a0b10] px-1.5 py-0.5 font-mono text-[#E99C05]">
                  FACES2026ADMIN
                </code>
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E99C05] to-amber-500 px-4 py-3 text-xs font-black uppercase tracking-widest text-black shadow-[0_8px_25px_-10px_rgba(233,156,5,0.5)] transition-all hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60"
            >
              <span>{submitting ? 'Authenticating…' : 'Authenticate'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="border-t border-white/[0.06] pt-3 text-center">
            <button
              type="button"
              onClick={() => router.push('/')}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60"
            >
              <ArrowLeft className="h-3 w-3" /> Return to Student App
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}