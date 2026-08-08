'use client';

import type { ReactNode } from 'react';

type Tone = 'gold' | 'emerald' | 'rose' | 'sky' | 'zinc' | 'amber' | 'violet';

const TONE: Record<Tone, string> = {
  gold: 'bg-[#E99C05]/10 text-[#F59E0B] border-[#E99C05]/30 hover:bg-[#E99C05]/20',
  emerald: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20',
  rose: 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20',
  sky: 'bg-sky-500/10 text-sky-300 border-sky-500/30 hover:bg-sky-500/20',
  amber: 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20',
  violet: 'bg-violet-500/10 text-violet-300 border-violet-500/30 hover:bg-violet-500/20',
  zinc: 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10',
};

interface IconButtonProps {
  icon: ReactNode;
  label?: string;
  onClick?: () => void;
  tone?: Tone;
  title?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}

/** Compact icon-led button used by tables, cards, and rows. Shows a label
 *  next to the icon when given; degrades to icon-only otherwise. */
export default function IconButton({
  icon,
  label,
  onClick,
  tone = 'zinc',
  title,
  disabled = false,
  type = 'button',
  ariaLabel,
}: IconButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title ?? ariaLabel}
      aria-label={ariaLabel ?? title ?? label}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60 ${TONE[tone]}`}
    >
      <span className="grid place-items-center">{icon}</span>
      {label && <span>{label}</span>}
    </button>
  );
}