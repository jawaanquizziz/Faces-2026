-- ====================================================================
-- 004_audit_logs.sql: Audit logs table for production PostgreSQL
-- Replaces in-memory auditLogs array previously stored in db.json
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id TEXT PRIMARY KEY,
    action TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'system',
    actor TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    ip TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow full access to audit_logs" ON public.audit_logs;
CREATE POLICY "Allow full access to audit_logs" ON public.audit_logs FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON public.audit_logs (actor);

GRANT ALL ON TABLE public.audit_logs TO anon, authenticated, service_role;