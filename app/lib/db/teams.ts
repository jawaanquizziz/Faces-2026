/**
 * app/lib/db/teams.ts
 *
 * Domain Database Layer — Teams and Squad Operations
 * Handles team retrieval, persistence, team joins, member additions, and substitute management.
 */

import { TeamItem } from '../mockDb';
import { query } from '../pg';
import { getCache, setCache, invalidateCache } from '../redis';

export function mapRowToTeam(row: any): TeamItem {
  return {
    teamCode: row.team_code,
    teamName: row.team_name,
    eventId: row.event_id,
    leaderEmail: row.leader_email,
    leaderPhone: row.leader_phone || '',
    paymentStatus: row.payment_status,
    members: row.members || [],
    substitutes: row.substitutes || [],
    createdAt: row.created_at,
  };
}

export async function getTeamsFromDb(): Promise<TeamItem[]> {
  const cacheKey = 'cache:teams:all';
  const cached = await getCache<TeamItem[]>(cacheKey);
  if (Array.isArray(cached)) return cached;

  try {
    const { rows } = await query<any>('SELECT * FROM public.teams ORDER BY created_at ASC');
    const teams = rows.map(mapRowToTeam);
    await setCache(cacheKey, teams, 180);
    return teams;
  } catch (pgErr: any) {
    console.warn('[db/teams] PostgreSQL query failed, attempting Supabase fallback:', pgErr.message);
    const { isSupabaseConfigured, supabaseAdmin } = await import('../supabase/admin');
    if (isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin
        .from('teams')
        .select('*')
        .order('created_at', { ascending: true });

      if (!error && data) {
        return data.map(mapRowToTeam);
      }
    }
    throw pgErr;
  }
}

export async function saveTeamToDb(team: TeamItem): Promise<void> {
  try {
    await query(
      `INSERT INTO public.teams
         (team_code, team_name, event_id, leader_email, leader_phone,
          payment_status, members, substitutes, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9)
       ON CONFLICT (team_code) DO UPDATE SET
         team_name=$2, event_id=$3, leader_email=$4, leader_phone=$5,
         payment_status=$6, members=$7::jsonb, substitutes=$8::jsonb`,
      [
        team.teamCode, team.teamName, team.eventId, team.leaderEmail,
        team.leaderPhone || '', team.paymentStatus || 'pending_members',
        JSON.stringify(team.members || []),
        JSON.stringify(team.substitutes || []),
        team.createdAt || new Date().toISOString(),
      ]
    );
    await invalidateCache('cache:teams:all');
    await invalidateCache('cache:events:all');
  } catch (pgErr: any) {
    console.warn('[db/teams] saveTeamToDb PG failed, attempting Supabase fallback:', pgErr.message);
    const { isSupabaseConfigured, supabaseAdmin } = await import('../supabase/admin');
    if (isSupabaseConfigured) {
      await supabaseAdmin.from('teams').upsert({
        team_code: team.teamCode,
        team_name: team.teamName,
        event_id: team.eventId,
        leader_email: team.leaderEmail,
        leader_phone: team.leaderPhone || '',
        payment_status: team.paymentStatus || 'pending_members',
        members: team.members || [],
        substitutes: team.substitutes || [],
        created_at: team.createdAt || new Date().toISOString(),
      });
      await invalidateCache('cache:teams:all');
      await invalidateCache('cache:events:all');
    } else {
      throw pgErr;
    }
  }
}

export async function deleteTeamFromDb(teamCode: string): Promise<void> {
  const cleanCode = teamCode.trim();
  try {
    await query('DELETE FROM public.teams WHERE team_code=$1', [cleanCode]);
    await invalidateCache('cache:teams:all');
    await invalidateCache('cache:events:all');
  } catch (pgErr: any) {
    console.warn('[db/teams] deleteTeamFromDb PG failed, attempting Supabase fallback:', pgErr.message);
    const { isSupabaseConfigured, supabaseAdmin } = await import('../supabase/admin');
    if (isSupabaseConfigured) {
      await supabaseAdmin.from('teams').delete().eq('team_code', cleanCode);
      await invalidateCache('cache:teams:all');
      await invalidateCache('cache:events:all');
    } else {
      throw pgErr;
    }
  }
}

export async function addPlayerToTeamInDb(
  teamCode: string,
  player: { name: string; rollNo: string; email?: string },
  isSubstitute = false
): Promise<TeamItem> {
  const teams = await getTeamsFromDb();
  const team = teams.find(t => t.teamCode === teamCode);
  if (!team) throw new Error(`Team with code "${teamCode}" not found.`);

  if (isSubstitute) {
    if (!team.substitutes) team.substitutes = [];
    if (!team.substitutes.some(s => s.rollNo.toUpperCase() === player.rollNo.toUpperCase())) {
      team.substitutes.push(player);
    }
  } else {
    if (!team.members.some(m => m.rollNo.toUpperCase() === player.rollNo.toUpperCase())) {
      team.members.push(player);
    }
  }
  await saveTeamToDb(team);
  return team;
}

export async function removePlayerFromTeamInDb(
  teamCode: string,
  rollNo: string
): Promise<TeamItem> {
  const teams = await getTeamsFromDb();
  const team = teams.find(t => t.teamCode === teamCode);
  if (!team) throw new Error(`Team with code "${teamCode}" not found.`);

  const cleanRoll = rollNo.trim().toUpperCase();
  team.members = team.members.filter(m => m.rollNo.trim().toUpperCase() !== cleanRoll);
  if (team.substitutes) {
    team.substitutes = team.substitutes.filter(s => s.rollNo.trim().toUpperCase() !== cleanRoll);
  }
  await saveTeamToDb(team);
  return team;
}
