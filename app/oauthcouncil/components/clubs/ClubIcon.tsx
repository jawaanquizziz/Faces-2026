'use client';

import type { ReactNode } from 'react';
import type { ClubIconKey } from '../../lib/adminTypes';
import { Building, Music2, Drama, Gamepad2, Brush, Trophy } from 'lucide-react';

interface ClubIconProps {
  iconKey: ClubIconKey;
}

const ICONS: Record<ClubIconKey, ReactNode> = {
  sports: <Trophy className="h-4 w-4 text-emerald-300" />,
  music: <Music2 className="h-4 w-4 text-violet-300" />,
  dance: <Drama className="h-4 w-4 text-pink-300" />,
  dramatics: <Drama className="h-4 w-4 text-amber-300" />,
  esports: <Gamepad2 className="h-4 w-4 text-sky-300" />,
  finearts: <Brush className="h-4 w-4 text-rose-300" />,
};

/** Maps the club `iconKey` (a stable string from the data layer) to a
 *  lucide-react icon. Keeps the data layer free of JSX. */
export default function ClubIcon({ iconKey }: ClubIconProps) {
  return (
    <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04]">
      {ICONS[iconKey] ?? (
        <Building className="h-4 w-4 text-zinc-300" />
      )}
    </span>
  );
}