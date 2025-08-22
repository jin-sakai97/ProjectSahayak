-- SchemeMatch Database Setup
-- Run this in your Supabase SQL Editor

-- NOTE: Do NOT modify auth.users in Supabase; it's managed by the platform.
-- RLS on auth.users is already configured by Supabase. Removing any ALTER on auth.users to avoid
-- "must be owner of table users" error.

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  phone TEXT,
  state TEXT,
  -- role for access control: user | official | admin
  role TEXT DEFAULT 'user' CHECK (role IN ('user','official','admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  preferences JSONB DEFAULT '{
    "categories": [],
    "complexity": "all",
    "notifications": {
      "email": true,
      "sms": false,
      "deadlines": true,
      "new_schemes": false
    },
    "language": "en"
  }'::jsonb,
  profile_data JSONB DEFAULT '{}'::jsonb
);

-- Backfill column for existing deployments
ALTER TABLE IF EXISTS public.profiles
  ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user' CHECK (role IN ('user','official','admin'));

-- Create quiz_history table
CREATE TABLE IF NOT EXISTS public.quiz_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  quiz_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  responses JSONB NOT NULL,
  matches JSONB NOT NULL,
  completed BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create saved_schemes table
CREATE TABLE IF NOT EXISTS public.saved_schemes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  scheme_id TEXT NOT NULL,
  saved_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  application_status TEXT DEFAULT 'not_started' CHECK (application_status IN ('not_started', 'in_progress', 'submitted', 'approved', 'rejected')),
  documents_collected TEXT[] DEFAULT '{}',
  notes TEXT,
  deadline_reminder TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_quiz_history_user_id ON public.quiz_history(user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_history_quiz_date ON public.quiz_history(quiz_date);
CREATE INDEX IF NOT EXISTS idx_saved_schemes_user_id ON public.saved_schemes(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_schemes_scheme_id ON public.saved_schemes(scheme_id);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_schemes ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Create RLS policies for quiz_history
CREATE POLICY "Users can view own quiz history" ON public.quiz_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own quiz history" ON public.quiz_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own quiz history" ON public.quiz_history
  FOR UPDATE USING (auth.uid() = user_id);

-- Create RLS policies for saved_schemes
CREATE POLICY "Users can view own saved schemes" ON public.saved_schemes
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own saved schemes" ON public.saved_schemes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own saved schemes" ON public.saved_schemes
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own saved schemes" ON public.saved_schemes
  FOR DELETE USING (auth.uid() = user_id);

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.profiles TO anon, authenticated;
GRANT ALL ON public.quiz_history TO anon, authenticated;
GRANT ALL ON public.saved_schemes TO anon, authenticated;

-- ============================================
-- Providers, Officials, Schemes (Admin module)
-- ============================================

-- Organizations that publish schemes (Gov/NGO)
CREATE TABLE IF NOT EXISTS public.providers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('government','ngo')),
  website TEXT,
  contact_email TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Officials linked to a provider
CREATE TABLE IF NOT EXISTS public.official_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  provider_id UUID REFERENCES public.providers(id) ON DELETE CASCADE NOT NULL,
  title TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Schemes master table
CREATE TABLE IF NOT EXISTS public.schemes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  jurisdiction TEXT CHECK (jurisdiction IN ('central','state','local')),
  state TEXT,
  categories TEXT[] DEFAULT '{}',
  benefit TEXT,
  apply_url TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft','review','published','archived')),
  published_at TIMESTAMPTZ,
  provider_id UUID REFERENCES public.providers(id) ON DELETE SET NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Required documents for a scheme
CREATE TABLE IF NOT EXISTS public.scheme_documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  scheme_id UUID REFERENCES public.schemes(id) ON DELETE CASCADE NOT NULL,
  label TEXT NOT NULL,
  is_optional BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Eligibility rules (simple JSON expression or metadata)
CREATE TABLE IF NOT EXISTS public.scheme_eligibility_rules (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  scheme_id UUID REFERENCES public.schemes(id) ON DELETE CASCADE NOT NULL,
  rule_key TEXT NOT NULL, -- e.g. age, income_bracket
  operator TEXT NOT NULL, -- e.g. gte, lte, equals, in
  value JSONB NOT NULL,
  weight INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Change log for schemes
CREATE TABLE IF NOT EXISTS public.scheme_updates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  scheme_id UUID REFERENCES public.schemes(id) ON DELETE CASCADE NOT NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  change_summary TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_schemes_provider ON public.schemes(provider_id);
CREATE INDEX IF NOT EXISTS idx_schemes_status ON public.schemes(status);
CREATE INDEX IF NOT EXISTS idx_official_user ON public.official_profiles(user_id);

-- Enable RLS
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.official_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_eligibility_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_updates ENABLE ROW LEVEL SECURITY;

-- Helper predicates
-- Officials or admins only
CREATE POLICY "officials read providers they created" ON public.providers
  FOR SELECT USING (
    auth.role() = 'authenticated'
    AND EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin')
    )
  );

-- Insert/update/delete providers by officials/admins
CREATE POLICY "officials manage providers" ON public.providers
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin'))
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin'))
  );

-- Official profiles
CREATE POLICY "officials manage own official_profile" ON public.official_profiles
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Schemes: public can read published
CREATE POLICY "public can read published schemes" ON public.schemes
  FOR SELECT USING (status = 'published');

-- Officials/Admins can read their drafts
CREATE POLICY "officials read own drafts" ON public.schemes
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin'))
  );

-- Officials/Admins can insert/update/delete schemes they created
CREATE POLICY "officials manage own schemes" ON public.schemes
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin'))
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin'))
  );

-- Child tables follow parent scheme access
CREATE POLICY "docs follow scheme access" ON public.scheme_documents
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.schemes s WHERE s.id = scheme_id AND (
      s.status = 'published' OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin'))
    ))
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin'))
  );

CREATE POLICY "rules follow scheme access" ON public.scheme_eligibility_rules
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.schemes s WHERE s.id = scheme_id AND (
      s.status = 'published' OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin'))
    ))
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin'))
  );

CREATE POLICY "updates by officials" ON public.scheme_updates
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin'))
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('official','admin'))
  );

-- Grants
GRANT ALL ON public.providers TO anon, authenticated;
GRANT ALL ON public.official_profiles TO authenticated;
GRANT ALL ON public.schemes TO anon, authenticated;
GRANT ALL ON public.scheme_documents TO anon, authenticated;
GRANT ALL ON public.scheme_eligibility_rules TO anon, authenticated;
GRANT ALL ON public.scheme_updates TO authenticated;
