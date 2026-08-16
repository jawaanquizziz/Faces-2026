import {
  Users,
  CalendarCheck,
  Trophy,
} from 'lucide-react';
import KpiCard from './KpiCard';
import { totalRegistrations } from '../lib/adminFilters';
import type { EventItem, UserSession } from '../lib/adminTypes';

interface KpiGridProps {
  events: EventItem[];
  users: UserSession[];
}

/** Three headline metrics. Driven entirely by the data passed in — easy to
 *  unit-test by mocking the props. */
export default function KpiGrid({ events, users }: KpiGridProps) {
  const studentCount = users.length;
  const registrationCount = totalRegistrations(users);
  const sportsCount = events.filter(e => e.category === 'sports').length;
  const culturalCount = events.filter(e => e.category === 'cultural').length;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <KpiCard
        label="Total Registered"
        value={studentCount}
        caption="Verified student profiles"
        accent="sky"
        icon={<Users className="h-3.5 w-3.5" />}
      />
      <KpiCard
        label="Event Registrations"
        value={registrationCount}
        caption="Reserved festival seats"
        accent="gold"
        icon={<CalendarCheck className="h-3.5 w-3.5" />}
      />
      <KpiCard
        label="Active Events"
        value={events.length}
        caption={`${sportsCount} sports · ${culturalCount} cultural`}
        accent="violet"
        icon={<Trophy className="h-3.5 w-3.5" />}
      />
    </div>
  );
}