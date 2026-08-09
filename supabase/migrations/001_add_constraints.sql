-- 001_add_constraints.sql: Add uniqueness, indexes, and capacity check trigger

-- Ensure a student cannot register twice for same event
CREATE UNIQUE INDEX IF NOT EXISTS uq_event_reg_user_email ON public.event_registrations (user_email, event_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_event_reg_roll_no ON public.event_registrations (roll_no, event_id);

-- Indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_events_id ON public.events (id);
CREATE INDEX IF NOT EXISTS idx_reg_event_id ON public.event_registrations (event_id);
CREATE INDEX IF NOT EXISTS idx_reg_user_email ON public.event_registrations (user_email);

-- Trigger to enforce event capacity atomically
-- Function
CREATE OR REPLACE FUNCTION public.check_event_capacity()
RETURNS trigger AS $$
DECLARE
    current_count INTEGER;
    max_cap INTEGER;
BEGIN
    SELECT registered_count, max_participants INTO current_count, max_cap FROM public.events WHERE id = NEW.event_id FOR UPDATE;
    IF current_count >= max_cap THEN
        RAISE EXCEPTION 'Event % is at full capacity', NEW.event_id;
    END IF;
    -- Increment count
    UPDATE public.events SET registered_count = registered_count + 1 WHERE id = NEW.event_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger on insert
DROP TRIGGER IF EXISTS trg_check_event_capacity ON public.event_registrations;
CREATE TRIGGER trg_check_event_capacity
BEFORE INSERT ON public.event_registrations
FOR EACH ROW EXECUTE FUNCTION public.check_event_capacity();

-- Ensure ticket redemption is atomic (assume tickets table exists elsewhere)
-- Example placeholder for future trigger
-- CREATE TRIGGER trg_ticket_redeem ...

-- Add NOT NULL constraints where appropriate
ALTER TABLE public.event_registrations ALTER COLUMN user_email SET NOT NULL;
ALTER TABLE public.event_registrations ALTER COLUMN roll_no SET NOT NULL;
ALTER TABLE public.event_registrations ALTER COLUMN event_id SET NOT NULL;

-- End of migration
