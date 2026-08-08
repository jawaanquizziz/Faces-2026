import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

/** Reusable empty-state block. Used when there are no events / no students
 *  matching the search, etc. */
export default function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.02] px-6 py-12 text-center">
      {icon && (
        <div className="grid h-10 w-10 place-items-center rounded-full border border-white/[0.08] bg-white/[0.04] text-zinc-400">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-bold uppercase tracking-wider text-white">
        {title}
      </h3>
      {description && (
        <p className="max-w-sm text-xs text-zinc-400">{description}</p>
      )}
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}