import type { ReactNode } from 'react';
import type { AccentTone } from '../lib/adminTypes';

interface KpiCardProps {
  label: string;
  value: ReactNode;
  caption?: ReactNode;
  accent?: AccentTone;
  icon?: ReactNode;
}

/** Single metric card on the dashboard. One accent colour, one number, a
 *  short caption. No competing badges. */
export default function KpiCard({
  label,
  value,
  caption,
  accent = 'gold',
  icon,
}: KpiCardProps) {
  const accentText: Record<AccentTone, string> = {
    gold: 'text-[#F59E0B]',
    emerald: 'text-emerald-300',
    rose: 'text-rose-300',
    sky: 'text-sky-300',
    violet: 'text-violet-300',
    zinc: 'text-zinc-200',
  };

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#11131a]/80 p-5 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_8px_24px_-12px_rgba(0,0,0,0.5)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
          {label}
        </p>
        {icon && (
          <span className={`grid h-7 w-7 place-items-center rounded-lg border border-white/[0.06] bg-white/[0.04] ${accentText[accent]}`}>
            {icon}
          </span>
        )}
      </div>
      <p
        className={`mt-3 font-outfit text-3xl font-black tracking-tight sm:text-4xl ${accentText[accent]}`}
      >
        {value}
      </p>
      {caption && (
        <p className="mt-1 text-[11px] text-zinc-400">{caption}</p>
      )}
    </div>
  );
}