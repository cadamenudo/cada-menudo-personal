CREATE TABLE public.feedback_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,
  message text NOT NULL,
  name text,
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.feedback_submissions TO service_role;
ALTER TABLE public.feedback_submissions ENABLE ROW LEVEL SECURITY;
CREATE INDEX feedback_submissions_created_at_idx ON public.feedback_submissions (created_at DESC);