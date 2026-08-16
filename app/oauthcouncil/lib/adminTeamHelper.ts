import type { EventItem, UserSession, TeamItem, Teammate } from './adminTypes';

export interface CollapsedTeamRow {
  teamKey: string;
  teamName: string;
  teamCode?: string;
  leader: UserSession;
  detail: NonNullable<NonNullable<UserSession['registrationDetails']>[string]>;
  members: { name: string; rollNo: string; isLeader: boolean }[];
  substitutes: Teammate[];
}

/** Build one collapsed row per team from registrants and explicit teams database.
 * Works seamlessly for both Sports and Cultural team/duo events.
 */
export function buildCollapsedTeamRows(
  eventId: string,
  registrants: UserSession[],
  event?: EventItem | null,
  teams: TeamItem[] = []
): CollapsedTeamRow[] {
  const map = new Map<string, CollapsedTeamRow>();

  // 1. Process explicit teams table records
  const eventTeams = teams.filter(t => t.eventId === eventId);
  eventTeams.forEach(t => {
    const key = t.teamCode;
    const leaderUser = registrants.find(
      u => u.email.toLowerCase() === t.leaderEmail?.toLowerCase() ||
           u.rollNo?.toUpperCase() === (t.members?.[0]?.rollNo || '').toUpperCase()
    );

    const members = (t.members || []).map((m: any, idx: number) => ({
      name: m.name || m.fullName || m.email || 'Member',
      rollNo: m.rollNo || 'N/A',
      isLeader: idx === 0,
    }));

    const dummyLeader: UserSession = leaderUser || {
      fullName: t.members?.[0]?.name || t.leaderEmail || 'Team Leader',
      rollNo: t.members?.[0]?.rollNo || 'LEADER',
      branch: 'GENERAL',
      email: t.leaderEmail || '',
      phoneNo: t.leaderPhone || '',
      registeredEvents: [eventId],
      registrationDetails: {
        [eventId]: {
          teamName: t.teamName,
          teamCode: t.teamCode,
          phoneNo: t.leaderPhone || '',
          status: 'confirmed',
          paymentStatus: t.paymentStatus || 'pending_members',
          teammates: t.members?.slice(1) || [],
          substitutes: t.substitutes || []
        }
      }
    };

    const detail = leaderUser?.registrationDetails?.[eventId] || {
      phoneNo: t.leaderPhone || '',
      teamName: t.teamName,
      teamCode: t.teamCode,
      status: 'confirmed',
      paymentStatus: t.paymentStatus || 'pending_members',
      teammates: t.members?.slice(1) || [],
      substitutes: t.substitutes || []
    };

    map.set(key, {
      teamKey: key,
      teamName: t.teamName,
      teamCode: t.teamCode,
      leader: dummyLeader,
      detail: detail as any,
      members,
      substitutes: t.substitutes || [],
    });
  });

  // 2. Process registrant profiles to catch any team not in explicit teams table
  registrants.forEach(u => {
    const detail = u.registrationDetails?.[eventId];
    if (!detail) return;

    const code = detail.teamCode?.trim();
    const key = code && code.length > 0 ? code : `__nocode__:${u.email}`;

    if (!map.has(key)) {
      const teammates = detail.teammates ?? [];
      const teamNameVal = event?.category === 'sports'
        ? (u.branch ? `${u.branch}` : (detail.teamName || 'Unnamed Team'))
        : (detail.teamName ?? 'Unnamed Team');

      map.set(key, {
        teamKey: key,
        teamName: teamNameVal,
        teamCode: code || undefined,
        leader: u,
        detail,
        members: [
          { name: u.fullName, rollNo: u.rollNo, isLeader: true },
          ...teammates.map(t => ({
            name: t.name,
            rollNo: t.rollNo,
            isLeader: false,
          })),
        ],
        substitutes: detail.substitutes ?? [],
      });
    } else {
      const existing = map.get(key)!;
      const alreadyMember = existing.members.some(
        m => m.rollNo?.toUpperCase() === u.rollNo.toUpperCase() ||
             m.name.toLowerCase() === u.fullName.toLowerCase()
      );
      if (!alreadyMember) {
        existing.members.push({ name: u.fullName, rollNo: u.rollNo, isLeader: false });
      }
    }
  });

  return Array.from(map.values());
}
