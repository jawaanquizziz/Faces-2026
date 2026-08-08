import type { ReactNode } from 'react';

interface SectionCardProps {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** Surface container used across the admin tabs. Quiet border, single soft
 *  shadow, optional header with title + description + actions. */
export default function SectionCard({
  title,
  description,
  actions,
  children,
  className = '',
  bodyClassName = '',
}: SectionCardProps) {
  return (
    <div
      className={`rounded-2xl border border-white/[0.06] bg-[#11131a]/80 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_8px_24px_-12px_rgba(0,0,0,0.5)] backdrop-blur-sm ${className}`}
    >
      {(title || actions) && (
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/[0.05] px-5 py-4">
          <div>
            {title && (
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-200">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-xs text-zinc-400 mt-0.5">{description}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={bodyClassName || 'p-5'}>{children}</div>
    </div>
  );
}