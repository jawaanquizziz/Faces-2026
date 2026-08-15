-- 002_add_team_sizing.sql : Add dynamic team sizing, substitutes columns, and settings table
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT TRUE;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS max_team_size INTEGER DEFAULT 5;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS max_substitutes INTEGER DEFAULT 0;

-- Create settings table if not exists
CREATE TABLE IF NOT EXISTS public.settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow full access to settings" ON public.settings;
CREATE POLICY "Allow full access to settings" ON public.settings FOR ALL USING (true);

-- Grant privileges
GRANT ALL ON TABLE public.settings TO anon, authenticated, service_role;
