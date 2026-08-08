'use client';

import type { EventItem, UserSession } from '../../lib/adminTypes';

interface RegistrationTableProps {
  event: EventItem;
  users: UserSession[];
}

/** Per-event roster table. The parent picks the event; we just render the
 *  list of students that registered for it. */
export default function RegistrationTable({
  event,
  users,
}: RegistrationTableProps) {
  const registrants = users.filter(u =>
    u.registeredEvents?.includes(event.id),
  );

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/[0.06] bg-[#11131a]/80">
      <header className="flex flex-col gap-1 border-b border-white/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-white">{event.title}</h3>
          <p className="text-[11px] text-zinc-400">
            {event.venue} · {event.time} · Day {event.day}
          </p>
        </div>
        <p className="font-mono text-xs">
          <span className="font-bold text-[#F59E0B]">
            {registrants.length}
          </span>{' '}
          <span className="text-zinc-400">
            / {event.maxParticipants} registered
          </span>
        </p>
      </header>

      <table className="w-full text-left text-xs">
        <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] uppercase tracking-wider text-zinc-400">
          <tr>
            <th className="px-4 py-3 font-semibold">Student</th>
            <th className="px-4 py-3 font-semibold">Roll</th>
            <th className="px-4 py-3 font-semibold">Branch</th>
            <th className="px-4 py-3 font-semibold">Email</th>
            <th className="px-4 py-3 font-semibold">Phone</th>
            <th className="px-4 py-3 font-semibold">Teammates</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.04]">
          {registrants.map(u => {
            const detail = u.registrationDetails?.[event.id];
            return (
              <tr
                key={u.email}
                className="transition-colors hover:bg-white/[0.02]"
              >
                <td className="px-4 py-3 font-bold text-white">
                  {u.fullName}
                </td>
                <td className="px-4 py-3 font-mono font-bold uppercase text-amber-300">
                  {u.rollNo}
                </td>
                <td className="px-4 py-3 uppercase text-zinc-300">
                  {u.branch}
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-zinc-300">
                  {u.email}
                </td>
                <td className="px-4 py-3 font-mono font-bold text-emerald-300">
                  {detail?.phoneNo || u.phoneNo || '—'}
                </td>
                <td className="px-4 py-3 text-zinc-300">
                  {detail?.teammates && detail.teammates.length > 0 ? (
                    <ul className="list-disc space-y-0.5 pl-4 text-[11px]">
                      {detail.teammates.map((tm, idx) => (
                        <li key={idx}>
                          <span className="font-bold text-white">
                            {tm.name}
                          </span>{' '}
                          <span className="text-zinc-500">({tm.rollNo})</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="italic text-zinc-500">Solo entry</span>
                  )}
                </td>
              </tr>
            );
          })}
          {registrants.length === 0 && (
            <tr>
              <td
                colSpan={6}
                className="px-4 py-8 text-center text-zinc-400"
              >
                No registrations for this event yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}