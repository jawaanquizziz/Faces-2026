'use client';

import type { EventItem, UserSession } from '../../lib/adminTypes';

interface RegistrationTableProps {
  event: EventItem;
  users: UserSession[];
  onEditStudent?: (student: UserSession) => void;
}

/** Per-event roster table. The parent picks the event; we just render the
 *  list of students that registered for it. */
export default function RegistrationTable({
  event,
  users,
  onEditStudent,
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
            {event.type !== 'solo' && (
              <th className="px-4 py-3 font-semibold">
                {event.category === 'sports' ? 'Branch (Team Name)' : 'Team Name'}
              </th>
            )}
            {event.type !== 'solo' && <th className="px-4 py-3 font-semibold">Teammates & Substitutes</th>}
            <th className="px-4 py-3 font-semibold">Payment Status & Txn ID</th>
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.04]">
          {registrants.map(u => {
            const detail = u.registrationDetails?.[event.id];
            const teamNameDisplay = event.category === 'sports' ? (u.branch || detail?.teamName || '—') : (detail?.teamName || '—');
            const substitutes = detail?.substitutes || [];
            const paymentStatus = detail?.paymentStatus || 'confirmed';
            const txnId = (detail as any)?.razorpayPaymentId || (detail as any)?.paymentId || null;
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
                {event.type !== 'solo' && (
                  <td className="px-4 py-3 font-bold text-white">
                    {teamNameDisplay}
                    {detail?.teamCode && (
                      <span className="ml-2 font-mono text-[10px] text-amber-400">({detail.teamCode})</span>
                    )}
                  </td>
                )}
                {event.type !== 'solo' && (
                  <td className="px-4 py-3 text-zinc-300 space-y-1">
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
                      <span className="italic text-zinc-500 text-[11px] block">No Teammates</span>
                    )}

                    {substitutes.length > 0 && (
                      <div className="pt-1 text-[11px]">
                        <span className="text-emerald-400 font-bold block text-[10px]">Subs:</span>
                        <ul className="list-disc space-y-0.5 pl-4 text-emerald-300">
                          {substitutes.map((sub, idx) => (
                            <li key={idx}>
                              <span>{sub.name}</span>{' '}
                              <span className="text-emerald-500">({sub.rollNo})</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </td>
                )}
                <td className="px-4 py-3">
                  <div className="space-y-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${
                        paymentStatus === 'paid' || paymentStatus === 'confirmed'
                          ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                          : 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          paymentStatus === 'paid' || paymentStatus === 'confirmed' ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                      />
                      {paymentStatus === 'paid' ? 'PAID (ONLINE)' : paymentStatus === 'confirmed' ? 'CONFIRMED' : paymentStatus.toUpperCase()}
                    </span>
                    {txnId && (
                      <div className="font-mono text-[10px] text-zinc-400">
                        Txn: <span className="text-emerald-300 font-bold">{txnId}</span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  {onEditStudent && (
                    <button
                      type="button"
                      onClick={() => onEditStudent(u)}
                      className="rounded border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60"
                    >
                      Edit
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
          {registrants.length === 0 && (
            <tr>
              <td
                colSpan={event.type === 'solo' ? 5 : 6}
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