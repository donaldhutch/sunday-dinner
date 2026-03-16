-- =============================================
-- Sunday Dinner — Database Schema
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Create dishes table
CREATE TABLE IF NOT EXISTS dishes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  servings integer DEFAULT 2,
  ingredients jsonb DEFAULT '[]'::jsonb,
  instructions jsonb DEFAULT '[]'::jsonb,
  tags text[] DEFAULT '{}',
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. Create weekly_plan table
CREATE TABLE IF NOT EXISTS weekly_plan (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  week_start_date date NOT NULL UNIQUE,
  monday uuid REFERENCES dishes(id) ON DELETE SET NULL,
  tuesday uuid REFERENCES dishes(id) ON DELETE SET NULL,
  wednesday uuid REFERENCES dishes(id) ON DELETE SET NULL,
  thursday uuid REFERENCES dishes(id) ON DELETE SET NULL,
  friday uuid REFERENCES dishes(id) ON DELETE SET NULL,
  saturday uuid REFERENCES dishes(id) ON DELETE SET NULL,
  sunday uuid REFERENCES dishes(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 3. Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER dishes_updated_at
  BEFORE UPDATE ON dishes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER weekly_plan_updated_at
  BEFORE UPDATE ON weekly_plan
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 4. Enable RLS
ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_plan ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies — allow all authenticated users
CREATE POLICY "Authenticated users can read dishes"
  ON dishes FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert dishes"
  ON dishes FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update dishes"
  ON dishes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete dishes"
  ON dishes FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can read weekly_plan"
  ON weekly_plan FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert weekly_plan"
  ON weekly_plan FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update weekly_plan"
  ON weekly_plan FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can delete weekly_plan"
  ON weekly_plan FOR DELETE TO authenticated USING (true);
