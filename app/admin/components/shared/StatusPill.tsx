import type { ReactNode } from 'react';

export type StatusTone =
  | 'gold'
  | 'emerald'
  | 'rose'
  | 'sky'
  | 'violet'
  | 'zinc'
  | 'amber';

const TONE_CLASSES: Record<StatusTone, string> = {
  gold: 'bg-[#E99C05]/10 text-[#F59E0B] border-[#E99C05]/30',
  emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  rose: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  sky: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
  violet: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
  zinc: 'bg-white/5 text-zinc-300 border-white/10',
  amber: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
};

interface StatusPillProps {
  tone?: StatusTone;
  children: ReactNode;
  icon?: ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}

/** A small coloured pill for status labels (locked, active, paid, etc.). */
export default function StatusPill({
  tone = 'zinc',
  children,
  icon,
  size = 'sm',
  className = '',
}: StatusPillProps) {
  const sizeClasses =
    size === 'md' ? 'text-xs px-2.5 py-1' : 'text-[10px] px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-bold uppercase tracking-wider ${TONE_CLASSES[tone]} ${sizeClasses} ${className}`}
    >
      {icon}
      {children}
    </span>
  );
}