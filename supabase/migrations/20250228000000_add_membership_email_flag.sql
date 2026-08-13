-- Migration to add welcome_email_sent flag to members table
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS welcome_email_sent BOOLEAN DEFAULT FALSE;

-- Indexes for performance (optional but recommended for production)
CREATE INDEX IF NOT EXISTS idx_members_welcome_email_sent ON public.members(welcome_email_sent) WHERE welcome_email_sent = FALSE;
CREATE INDEX IF NOT EXISTS idx_payments_status_type ON public.payments(status, payment_type);
