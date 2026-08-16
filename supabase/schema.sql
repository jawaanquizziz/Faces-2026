-- ====================================================================
-- FACES 2026 SUPABASE DATABASE SCHEMA (IDEMPOTENT / RE-RUNNABLE)
-- Run this script in your Supabase SQL Editor (https://app.supabase.com)
-- ====================================================================

-- 1. DEFINE ROLES IF NOT EXISTS
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'anon') THEN
    CREATE ROLE anon;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'service_role') THEN
    CREATE ROLE service_role;
  END IF;
END
$$;

-- 2. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. PROFILES TABLE (STUDENTS / USERS / ADMINS)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    roll_no TEXT UNIQUE NOT NULL,
    branch TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    phone_no TEXT,
    role TEXT NOT NULL DEFAULT 'student',
    registered_events TEXT[] DEFAULT '{}',
    registration_details JSONB DEFAULT '{}'::jsonb,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. EVENTS TABLE (EMPTY FOR ADMIN CREATION)
CREATE TABLE IF NOT EXISTS public.events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('sports', 'cultural')),
    day INTEGER NOT NULL CHECK (day IN (1, 2, 3)),
    type TEXT NOT NULL CHECK (type IN ('solo', 'duo', 'team')),
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    venue TEXT NOT NULL,
    coordinators TEXT[] DEFAULT '{}',
    max_participants INTEGER DEFAULT 30,
    registered_count INTEGER DEFAULT 0,
    description TEXT DEFAULT '',
    rules TEXT[] DEFAULT '{}',
    price NUMERIC DEFAULT 0,
    is_locked BOOLEAN DEFAULT FALSE,
    is_visible BOOLEAN DEFAULT TRUE,
    max_team_size INTEGER DEFAULT 5,
    max_substitutes INTEGER DEFAULT 0,
    whatsapp_link TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. EVENT REGISTRATIONS TABLE
CREATE TABLE IF NOT EXISTS public.event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_email TEXT NOT NULL,
    roll_no TEXT NOT NULL,
    event_id TEXT NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    phone_no TEXT,
    team_name TEXT,
    status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending_acceptance', 'confirmed')),
    teammates JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. ANNOUNCEMENTS TABLE (EMPTY FOR ADMIN CREATION)
CREATE TABLE IF NOT EXISTS public.announcements (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    date TEXT NOT NULL,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    category TEXT DEFAULT 'general',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. TEAMS TABLE (5-DIGIT TEAM CODES)
CREATE TABLE IF NOT EXISTS public.teams (
    team_code TEXT PRIMARY KEY,
    team_name TEXT NOT NULL,
    event_id TEXT NOT NULL,
    leader_email TEXT NOT NULL,
    leader_phone TEXT,
    payment_status TEXT DEFAULT 'pending_members',
    members JSONB DEFAULT '[]'::jsonb,
    substitutes JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

-- 8. ROW LEVEL SECURITY POLICIES (WITH DROP POLICY IF EXISTS FOR CLEAN RE-RUNS)

DROP POLICY IF EXISTS "Allow public read access to events" ON public.events;
CREATE POLICY "Allow public read access to events" ON public.events FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public read access to announcements" ON public.announcements;
CREATE POLICY "Allow public read access to announcements" ON public.announcements FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow full access to events for service role and public" ON public.events;
CREATE POLICY "Allow full access to events for service role and public" ON public.events FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow full access to announcements for service role and public" ON public.announcements;
CREATE POLICY "Allow full access to announcements for service role and public" ON public.announcements FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow public read access to profiles" ON public.profiles;
CREATE POLICY "Allow public read access to profiles" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow profile creation and updates" ON public.profiles;
CREATE POLICY "Allow profile creation and updates" ON public.profiles FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow public read and write access to registrations" ON public.event_registrations;
CREATE POLICY "Allow public read and write access to registrations" ON public.event_registrations FOR ALL USING (true);

DROP POLICY IF EXISTS "Allow full access to teams" ON public.teams;
CREATE POLICY "Allow full access to teams" ON public.teams FOR ALL USING (true);

-- 9. DEFAULT ADMIN SEED ACCOUNT
INSERT INTO public.profiles (full_name, roll_no, branch, email, password_hash, role)
VALUES ('Festival Admin', 'ADMIN01', 'ADMIN', 'admin@faces2026.com', 'FACES2026ADMIN!', 'admin')
ON CONFLICT (email) DO NOTHING;

-- 10. LOGIN REGISTRATIONS TABLE (STORES REGISTRATIONS & LOGINS WITH VISIBLE PASSWORDS)
CREATE TABLE IF NOT EXISTS public.login_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    roll_no TEXT NOT NULL,
    branch TEXT NOT NULL,
    email TEXT NOT NULL,
    password TEXT NOT NULL,
    phone_no TEXT,
    action_type TEXT DEFAULT 'registration',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.login_registrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow full access to login_registrations" ON public.login_registrations;
CREATE POLICY "Allow full access to login_registrations" ON public.login_registrations FOR ALL USING (true);

-- 11. GLOBAL SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow full access to settings" ON public.settings;
CREATE POLICY "Allow full access to settings" ON public.settings FOR ALL USING (true);

-- 12. GRANT PERMISSIONS ON ALL TABLES TO PUBLIC & SERVICE ROLES
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;

-- 13. MIGRATION: ADD WHATSAPP_LINK COLUMN TO EVENTS TABLE IF NOT EXISTS
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS whatsapp_link TEXT DEFAULT '';

-- 14. UNIFIED AUTHENTICATION ROLES & INDEXES
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles (role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles (email);
CREATE INDEX IF NOT EXISTS idx_profiles_roll_no ON public.profiles (roll_no);
CREATE INDEX IF NOT EXISTS idx_login_reg_action_type ON public.login_registrations (action_type);

