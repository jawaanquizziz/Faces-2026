'use client';

import { useRouter } from 'next/navigation';
import { LogOut, RefreshCw } from 'lucide-react';

interface AdminHeaderProps {
  loading: boolean;
  onRefresh: () => void;
  onLogout: () => void;
}

/** Top sticky bar for the authenticated admin view. Branding + sync status on
 *  the left, refresh + logout on the right. No live-preview toggle. */
export default function AdminHeader({
  loading,
  onRefresh,
  onLogout,
}: AdminHeaderProps) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#0a0b10]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#E99C05] to-amber-600 font-black text-black shadow-[0_4px_18px_-4px_rgba(233,156,5,0.4)]">
            F26
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold uppercase tracking-wider text-white sm:text-lg">
                FACES 2026{' '}
                <span className="text-[#E99C05]">Admin</span>
              </h1>
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Supabase connected
              </span>
            </div>
            <p className="hidden text-[11px] text-zinc-400 sm:block">
              Central operations for registrations
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300 sm:hidden">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live
          </span>

          <button
            type="button"
            onClick={() => router.push('/')}
            className="hidden rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs font-bold text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60 sm:inline-flex"
          >
            Student App
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh dashboard data"
            title="Refresh"
            className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-rose-300 transition-colors hover:bg-rose-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/60"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}