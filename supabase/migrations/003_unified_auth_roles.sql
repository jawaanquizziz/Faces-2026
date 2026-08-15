-- ====================================================================
-- 003_unified_auth_roles.sql: Unified Authentication & Roles
-- ====================================================================

-- 1. Ensure 'role' column exists in profiles with default 'student'
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'student';

-- 2. Add or update check constraint for role
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'profiles_role_check'
  ) THEN
    ALTER TABLE public.profiles 
    ADD CONSTRAINT profiles_role_check 
    CHECK (role IN ('student', 'admin', 'offline_desk'));
  END IF;
END $$;

-- 3. Ensure last_login_at column exists in profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP WITH TIME ZONE;

-- 4. Ensure password_hash column exists in profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- 5. Create performance indexes for unified login lookups
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles (role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles (email);
CREATE INDEX IF NOT EXISTS idx_profiles_roll_no ON public.profiles (roll_no);
CREATE INDEX IF NOT EXISTS idx_login_reg_action_type ON public.login_registrations (action_type);

-- 6. Upsert default admin account with explicit 'admin' role
INSERT INTO public.profiles (full_name, roll_no, branch, email, password_hash, role)
VALUES ('Festival Admin', 'ADMIN01', 'ADMIN', 'admin@faces2026.com', 'FACES2026ADMIN!', 'admin')
ON CONFLICT (email) 
DO UPDATE SET 
    role = 'admin',
    password_hash = COALESCE(public.profiles.password_hash, EXCLUDED.password_hash);
