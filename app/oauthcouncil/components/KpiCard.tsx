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
    <div className="rounded-2xl border border-zinc-900 bg-[#111217]/40 shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-md p-5 hover:border-brand-gold/25 transition-all duration-300 relative overflow-hidden group">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
          {label}
        </p>
        {icon && (
          <span className={`grid h-7 w-7 place-items-center rounded-lg border border-zinc-800 bg-zinc-950/60 ${accentText[accent]} group-hover:scale-105 transition-transform`}>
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
        <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">{caption}</p>
      )}
    </div>
  );
}