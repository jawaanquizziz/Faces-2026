-- ====================================================================
-- FACES 2026 SUPABASE DATABASE SCHEMA & SEED SCRIPT
-- Run this script in your Supabase SQL Editor (https://app.supabase.com)
-- ====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. DROP TABLES IF THEY EXIST (OPTIONAL FOR CLEAN RESET)
-- DROP TABLE IF EXISTS event_registrations CASCADE;
-- DROP TABLE IF EXISTS announcements CASCADE;
-- DROP TABLE IF EXISTS events CASCADE;
-- DROP TABLE IF EXISTS profiles CASCADE;

-- 3. PROFILES TABLE (STUDENTS / USERS / ADMINS)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    roll_no TEXT UNIQUE NOT NULL,
    branch TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT, -- Optional if using custom auth or Supabase Auth fallback
    phone_no TEXT,
    role TEXT NOT NULL DEFAULT 'student',
    registered_events TEXT[] DEFAULT '{}',
    registration_details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. EVENTS TABLE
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
    price NUMERIC DEFAULT 150,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. EVENT REGISTRATIONS TABLE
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

-- 6. ANNOUNCEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.announcements (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    date TEXT NOT NULL,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    category TEXT DEFAULT 'general',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- 8. ROW LEVEL SECURITY POLICIES

-- Public / Anon can view events and announcements
CREATE POLICY "Allow public read access to events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Allow public read access to announcements" ON public.announcements FOR SELECT USING (true);

-- Admin & public write policies for events & announcements (controlled via API or Service Role)
CREATE POLICY "Allow full access to events for service role and public" ON public.events FOR ALL USING (true);
CREATE POLICY "Allow full access to announcements for service role and public" ON public.announcements FOR ALL USING (true);

-- Profiles policies
CREATE POLICY "Allow public read access to profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Allow profile creation and updates" ON public.profiles FOR ALL USING (true);

-- Registrations policies
CREATE POLICY "Allow public read and write access to registrations" ON public.event_registrations FOR ALL USING (true);

-- 9. INITIAL SEED DATA FOR EVENTS
INSERT INTO public.events (id, title, category, day, type, date, time, venue, coordinators, max_participants, registered_count, description, rules, price)
VALUES
-- Sports Day 1
('s-football', 'Football Event', 'sports', 1, 'team', 'Day 1 - Aug 19', '3:00pm to 4:00pm', 'AX211', ARRAY['Rahul Sharma (CSE)', 'Ananya Sen (ECE)'], 60, 4, 'A thrilling 7-a-side football tournament. Showcase your skill and teamwork on the pitch.', ARRAY['Squad of 7+3 subs', 'No offsides', '10 min halves', 'Studs mandatory'], 150),
('s-basketball', '3v3 Hoop Battle', 'sports', 1, 'team', 'Day 1 - Aug 19', '10:00am to 12:00pm', 'Outdoor Court B', ARRAY['Kabir Mehta (ME)', 'Sneha Patil (EEE)'], 48, 12, 'Fast-paced half-court basketball battle. Bring your best shooters.', ARRAY['Max 4 players per team', '12-minute match time', 'First to 21 wins'], 150),
('s-badminton-solo', 'Badminton Championship', 'sports', 1, 'solo', 'Day 1 - Aug 19', '11:00am to 1:00pm', 'Indoor Sports Hall A', ARRAY['Pooja Iyer (CSE)'], 32, 8, 'Solo badminton knockouts. Rally your way to the top spot.', ARRAY['Single set of 21 points', 'Standard BWF rules', 'Bring your own racket'], 150),
('s-tabletennis-solo', 'Table Tennis Smash', 'sports', 1, 'solo', 'Day 1 - Aug 19', '2:00pm to 4:00pm', 'Student TT Room', ARRAY['Rohan Das (IT)'], 16, 6, 'Lightning-fast solo TT showdown. Spin, slice, and smash to victory.', ARRAY['Best of 3 sets', '11 points per set', 'Deuce rule applies'], 100),
('s-chess', 'Grandmaster Chess', 'sports', 1, 'solo', 'Day 1 - Aug 19', '1:00pm to 4:00pm', 'Library Quiet Zone', ARRAY['Vikram Roy (ECE)'], 24, 15, 'Strategic classical chess tournament. Outsmart your opponents.', ARRAY['15 min + 10 sec increment', 'Swiss system rounds', 'Touch-move rule strictly enforced'], 100),
('s-volleyball', 'Volleyball Clash', 'sports', 1, 'team', 'Day 1 - Aug 19', '4:00pm to 6:00pm', 'Main Sports Ground', ARRAY['Arjun Singh (CE)', 'Neha Rao (CSE)'], 36, 18, 'Spike and block your way to glory in this high-energy 6v6 tournament.', ARRAY['6 players per side + 2 subs', 'Best of 3 sets (25, 25, 15)', 'Rotation mandatory'], 200),

-- Sports Day 2
('s-cricket', 'Gully Cricket 6s', 'sports', 2, 'team', 'Day 2 - Aug 20', '9:00am to 1:00pm', 'College Main Ground', ARRAY['Aman Verma (ME)', 'Dev Patel (CSE)'], 48, 24, 'High-intensity 6-a-side tape ball cricket. Fast, explosive, and fun.', ARRAY['6 overs per side', 'Max 2 overs per bowler', 'Direct hit net boundary rules apply'], 250),
('s-badminton-duo', 'Doubles Badminton Blitz', 'sports', 2, 'duo', 'Day 2 - Aug 20', '10:00am to 12:30pm', 'Indoor Sports Hall B', ARRAY['Pooja Iyer (CSE)', 'Karan Shah (ECE)'], 32, 10, 'Pair up for doubles badminton mayhem. Communication is key.', ARRAY['Teams of 2 players', 'Best of 3 sets to 15 points', 'Knockout format'], 200),
('s-carrom', 'Carrom Striker Cup', 'sports', 2, 'duo', 'Day 2 - Aug 20', '11:00am to 2:00pm', 'Student Activity Center', ARRAY['Siddharth Nair (IT)'], 32, 14, 'Precision and positioning. Double board carrom tournament.', ARRAY['Pairs competition', 'Queen carries 3 points', '29 points win target'], 100),
('s-esports-bgmi', 'BGMI Squad Battle', 'sports', 2, 'team', 'Day 2 - Aug 20', '2:00pm to 5:00pm', 'Seminar Hall 1 (LAN)', ARRAY['Tushar Gupta (CSE)', 'Yash Joshi (AI)'], 64, 40, 'Battle Royale squad tournament. Drop, loot, and conquer Erangel.', ARRAY['Squads of 4', 'Emulators prohibited', 'Points based on placement + kills'], 200),

-- Cultural Day 1
('c-battle-bands', 'Battle of the Bands', 'cultural', 1, 'team', 'Day 1 - Aug 19', '5:00pm to 8:00pm', 'Open Air Theatre (OAT)', ARRAY['Aarav Kapoor (Musoc)', 'Diya Sharma (CSE)'], 10, 4, 'Rock the main stage! Live band competition across all genres.', ARRAY['15 min setup + performance time', 'Originals or covers allowed', 'Drums provided'], 500),
('c-solo-singing', 'Voice of Faces (Solo)', 'cultural', 1, 'solo', 'Day 1 - Aug 19', '2:00pm to 4:30pm', 'Auditorium Block A', ARRAY['Meera Nair (Musoc)'], 25, 18, 'Showcase your vocal pitch and stage presence.', ARRAY['Time limit: 3+1 minutes', 'Backing track or 1 instrument allowed', 'Judged on pitch, rhythm, and feel'], 150),
('c-street-play', 'Nukkad Natak', 'cultural', 1, 'team', 'Day 1 - Aug 19', '12:00pm to 3:00pm', 'Central Fountain Plaza', ARRAY['Ravi Shastri (Dramatics)', 'Simran Kaur (BT)'], 12, 5, 'High-impact social street plays.', ARRAY['Team size: 8 to 20', 'Max time: 12 minutes', 'No electronic props allowed'], 300),

-- Cultural Day 2
('c-fashion-show', 'Vogue Runway Fashion Show', 'cultural', 2, 'team', 'Day 2 - Aug 20', '6:00pm to 9:00pm', 'Main Auditorium', ARRAY['Tanvi Shah (Fashion Club)', 'Rohan Varma (Design)'], 8, 6, 'Theme-based fashion walkthrough. Elegance meets attitude.', ARRAY['Team size: 10 to 18 models', 'Time limit: 10 mins including intro', 'Props allowed'], 600),
('c-solo-dance', 'Street Beats (Solo Dance)', 'cultural', 2, 'solo', 'Day 2 - Aug 20', '3:00pm to 5:30pm', 'Amphitheatre Stage', ARRAY['Kavya Reddy (Dance Club)'], 30, 22, 'Express your energy through hip-hop, contemporary, or classical solo dance.', ARRAY['Time limit: 2 to 3 minutes', 'Audio track must be submitted prior', 'Judged on choreography and energy'], 150),

-- Cultural Day 3
('c-group-dance', 'Step Up (Group Dance)', 'cultural', 3, 'team', 'Day 3 - Aug 21', '4:00pm to 7:30pm', 'Main Auditorium Stage', ARRAY['Kavya Reddy (Dance Club)', 'Aditya Roy (ME)'], 12, 9, 'Synchronized explosive group dance performances.', ARRAY['Team size: 6 to 16 members', 'Time limit: 6 to 8 minutes', 'Fire & fluid props prohibited'], 500),
('c-standup', 'Laugh Out Loud (Standup)', 'cultural', 3, 'solo', 'Day 3 - Aug 21', '1:00pm to 3:30pm', 'Mini Audi 2', ARRAY['Varun Grover Fan Club'], 20, 14, 'Bring your best punchlines and comedic timing.', ARRAY['Time limit: 4 to 5 minutes', 'No offensive personal attacks', 'Original material only'], 150)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    category = EXCLUDED.category,
    day = EXCLUDED.day,
    type = EXCLUDED.type,
    date = EXCLUDED.date,
    time = EXCLUDED.time,
    venue = EXCLUDED.venue,
    coordinators = EXCLUDED.coordinators,
    max_participants = EXCLUDED.max_participants,
    registered_count = EXCLUDED.registered_count,
    description = EXCLUDED.description,
    rules = EXCLUDED.rules,
    price = EXCLUDED.price;

-- 10. INITIAL SEED DATA FOR ANNOUNCEMENTS
INSERT INTO public.announcements (id, title, content, date, priority, category)
VALUES
('ann-1', 'Welcome to FACES 2026!', 'Registration for sports and cultural events is now officially open! Register early before slots fill up.', 'Aug 10', 'high', 'general'),
('ann-2', 'Gully Cricket Slot Expansion', 'Due to high demand, Gully Cricket 6s slots have been increased to 48 teams!', 'Aug 12', 'medium', 'sports'),
('ann-3', 'Battle of the Bands Sound Check', 'Band sound checks will take place at 2:00 PM on Day 1 at OAT. Please report on time.', 'Aug 15', 'high', 'cultural')
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    content = EXCLUDED.content,
    date = EXCLUDED.date,
    priority = EXCLUDED.priority,
    category = EXCLUDED.category;

