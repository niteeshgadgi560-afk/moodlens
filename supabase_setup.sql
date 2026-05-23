-- ============================================================
-- MoodLens – Supabase SQL Setup
-- Run this entire file in: Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Journal entries table
CREATE TABLE IF NOT EXISTS journal_entries (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date        DATE NOT NULL,
  text        TEXT NOT NULL,
  mood        TEXT CHECK (mood IN ('happy','sad','neutral')) NOT NULL,
  score       INTEGER CHECK (score BETWEEN 1 AND 10) NOT NULL,
  emotions    TEXT[] NOT NULL DEFAULT '{}',
  summary     TEXT NOT NULL DEFAULT '',
  positives   TEXT[] NOT NULL DEFAULT '{}',
  stressors   TEXT[] NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- 2. Insights table (one row per user, upserted each time)
CREATE TABLE IF NOT EXISTS insights (
  id             UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id        UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  happy_insight  TEXT NOT NULL DEFAULT '',
  sad_insight    TEXT NOT NULL DEFAULT '',
  dominant_mood  TEXT CHECK (dominant_mood IN ('happy','sad','neutral')) NOT NULL DEFAULT 'neutral',
  pattern_note   TEXT NOT NULL DEFAULT '',
  generated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Row Level Security — users can only see/edit their OWN rows

ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE insights         ENABLE ROW LEVEL SECURITY;

-- Journal entries policies
CREATE POLICY "Users read own entries"
  ON journal_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own entries"
  ON journal_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own entries"
  ON journal_entries FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete own entries"
  ON journal_entries FOR DELETE
  USING (auth.uid() = user_id);

-- Insights policies
CREATE POLICY "Users read own insights"
  ON insights FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own insights"
  ON insights FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own insights"
  ON insights FOR UPDATE
  USING (auth.uid() = user_id);

-- Done! Your database is ready.
