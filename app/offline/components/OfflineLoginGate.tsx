'use client';

import { useState, type FormEvent } from 'react';
import { ShieldCheck, ArrowRight, Lock, Eye, EyeOff } from 'lucide-react';

interface OfflineLoginGateProps {
  onAuthenticated: () => void;
}

export default function OfflineLoginGate({ onAuthenticated }: OfflineLoginGateProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/offline/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        sessionStorage.setItem('faces_offline_desk', 'true');
        onAuthenticated();
      } else {
        setError(data.error || 'Invalid password. Please try again.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#07080a] px-4">
      {/* Background glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(233,156,5,0.18) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Header badge */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E99C05]/30 bg-gradient-to-br from-[#E99C05]/20 to-amber-700/10 shadow-[0_0_40px_-10px_rgba(233,156,5,0.4)]">
            <ShieldCheck className="h-8 w-8 text-[#E99C05]" />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-widest text-white"
            style={{ fontFamily: 'Outfit, sans-serif' }}>
            Offline Desk
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            FACES 2026 · Festival Operations
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-white/[0.07] bg-[#0f1016]/90 p-8 shadow-2xl backdrop-blur-xl">
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-[#E99C05]/20 bg-[#E99C05]/[0.06] px-4 py-3">
            <Lock className="h-4 w-4 shrink-0 text-[#E99C05]" />
            <p className="text-xs text-amber-200/80">
              Staff access only. Enter the offline desk password provided by the festival management.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-center text-sm font-semibold text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="offline-password"
                className="block text-[11px] font-bold uppercase tracking-widest text-zinc-400"
              >
                Desk Password
              </label>
              <div className="relative">
                <input
                  id="offline-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter staff password"
                  autoComplete="off"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#08090d] px-4 py-3 pr-12 font-mono text-sm text-white placeholder-zinc-600 transition-all focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/25"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors hover:text-zinc-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !password}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E99C05] to-amber-500 px-4 py-3.5 text-sm font-black uppercase tracking-widest text-black shadow-[0_8px_30px_-10px_rgba(233,156,5,0.5)] transition-all hover:from-amber-400 hover:to-amber-500 hover:shadow-[0_12px_35px_-10px_rgba(233,156,5,0.65)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                  Verifying…
                </>
              ) : (
                <>
                  Access Desk
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-600">
          FACES 2026 · For festival staff use only
        </p>
      </div>
    </div>
  );
}
