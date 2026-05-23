import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type MoodType = 'happy' | 'sad' | 'neutral'

export interface JournalEntry {
  id?: string
  user_id: string
  date: string          // YYYY-MM-DD
  text: string
  mood: MoodType
  score: number         // 1-10
  emotions: string[]
  summary: string
  positives: string[]
  stressors: string[]
  created_at?: string
}

export interface InsightsData {
  id?: string
  user_id: string
  happy_insight: string
  sad_insight: string
  dominant_mood: MoodType
  pattern_note: string
  generated_at?: string
}
