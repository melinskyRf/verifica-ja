-- Profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  plan text NOT NULL DEFAULT 'free',
  credits int NOT NULL DEFAULT 3,
  searches_this_month int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Searches history
CREATE TABLE public.searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  search_type text NOT NULL,
  search_value_masked text NOT NULL,
  search_value_hash text NOT NULL,
  score int NOT NULL,
  risk_level text NOT NULL,
  result_data jsonb NOT NULL,
  credits_used int NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_searches_user ON public.searches(user_id, created_at DESC);
GRANT SELECT, INSERT ON public.searches TO authenticated;
GRANT ALL ON public.searches TO service_role;
ALTER TABLE public.searches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own searches" ON public.searches FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own searches" ON public.searches FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Community reports
CREATE TABLE public.community_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reported_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_type text NOT NULL,
  target_value_hash text NOT NULL,
  target_value_masked text,
  fraud_type text NOT NULL,
  description text,
  report_count int NOT NULL DEFAULT 1,
  verified boolean NOT NULL DEFAULT false,
  last_reported_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(target_value_hash)
);
CREATE INDEX idx_reports_hash ON public.community_reports(target_value_hash);
GRANT SELECT ON public.community_reports TO anon, authenticated;
GRANT INSERT, UPDATE ON public.community_reports TO authenticated;
GRANT ALL ON public.community_reports TO service_role;
ALTER TABLE public.community_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reports public read" ON public.community_reports FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert reports" ON public.community_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = reported_by);
CREATE POLICY "Authenticated users can update reports" ON public.community_reports FOR UPDATE TO authenticated USING (true);

-- Score cache (24h)
CREATE TABLE public.score_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  search_value_hash text UNIQUE NOT NULL,
  search_type text NOT NULL,
  score int NOT NULL,
  risk_level text NOT NULL,
  raw_results jsonb NOT NULL,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 hours'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_cache_hash ON public.score_cache(search_value_hash);
GRANT SELECT ON public.score_cache TO authenticated;
GRANT ALL ON public.score_cache TO service_role;
ALTER TABLE public.score_cache ENABLE ROW LEVEL SECURITY;
-- No client policies: only server (service_role) reads/writes cache

-- Credit transactions
CREATE TABLE public.credit_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  amount int NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_tx_user ON public.credit_transactions(user_id, created_at DESC);
GRANT SELECT ON public.credit_transactions TO authenticated;
GRANT ALL ON public.credit_transactions TO service_role;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own tx" ON public.credit_transactions FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', NEW.email));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();