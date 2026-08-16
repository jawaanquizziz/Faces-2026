/**
 * app/lib/db/audit.ts
 *
 * Domain Database Layer — Audit Logging
 * Handles recording administrative and security actions with IP tracking and timestamped entries.
 */

import { query } from '../pg';

export interface AuditLogItem {
  id: string;
  action: string;
  category?: string;
  actor: string;
  details: string;
  timestamp: string;
  ip?: string;
}

export type AuditLogEntry = AuditLogItem;

export async function getAuditLogsFromDb(): Promise<AuditLogItem[]> {
  const { rows } = await query<any>(
    'SELECT * FROM public.audit_logs ORDER BY created_at DESC LIMIT 500'
  );
  return rows.map((r: any) => ({
    id: r.id,
    action: r.action,
    category: r.category || 'system',
    actor: r.actor,
    details: r.details || '',
    timestamp: r.created_at,
    ip: r.ip || undefined,
  }));
}

export async function logAuditActivity(params: {
  action: string;
  category?: string;
  actor: string;
  details: string;
  ip?: string;
}): Promise<void> {
  const id = `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  try {
    await query(
      `INSERT INTO public.audit_logs (id, action, category, actor, details, ip)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        id, params.action, params.category || 'system',
        params.actor, params.details, params.ip || null,
      ]
    );
  } catch (err: any) {
    console.error('[db/audit] logAuditActivity error:', err.message);
  }
}
