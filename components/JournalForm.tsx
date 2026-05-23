'use client'

import { useState, useEffect } from 'react'
import { supabase, JournalEntry } from '@/lib/supabase'
import { todayStr, formatDate, moodColor } from '@/lib/utils'
import { MoodPill } from './MoodPill'
import { LoadingDots } from './LoadingDots'

interface Props {
  userId: string
}

export function JournalForm({ userId }: Props) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<JournalEntry | null>(null)
  const [error, setError] = useState('')
  const [initialLoading, setInitialLoading] = useState(true)

  const today = todayStr()

  // Load today's entry if it exists
  useEffect(() => {
    async function loadToday() {
      const { data } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', userId)
        .eq('date', today)
        .single()

      if (data) {
        setText(data.text)
        setResult(data)
      }
      setInitialLoading(false)
    }
    loadToday()
  }, [userId, today])

  async function handleAnalyze() {
    if (text.trim().length < 20) {
      setError('Please write at least a sentence or two!')
      return
    }
    setError('')
    setLoading(true)

    try {
      // 1. Call the AI API
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      const analysis = await res.json()
      if (!res.ok) throw new Error(analysis.error)

      // 2. Save to Supabase (upsert so today's entry can be updated)
      const entry: JournalEntry = {
        user_id: userId,
        date: today,
        text,
        ...analysis,
      }

      const { data, error: dbError } = await supabase
        .from('journal_entries')
        .upsert(entry, { onConflict: 'user_id,date' })
        .select()
        .single()

      if (dbError) throw dbError
      setResult(data)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted">
        <LoadingDots />
      </div>
    )
  }

  return (
    <div>
      {/* Date */}
      <p className="text-sm text-muted mb-1">{formatDate(today)}</p>
      <p className="text-base text-muted/70 italic mb-5 leading-relaxed">
        {result
          ? "You've already journaled today. You can update your entry below."
          : "How are you feeling today? Write freely — your thoughts, moments, or whatever is on your mind."}
      </p>

      {/* Textarea */}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Start writing here..."
        maxLength={2000}
        rows={7}
        className="w-full bg-surface border border-border rounded-xl px-5 py-4 text-sm leading-relaxed placeholder:text-muted/40 focus:outline-none focus:border-accent transition-colors"
      />
      <div className="flex items-center justify-between mt-1.5 mb-4">
        <span className="text-xs text-red-400">{error}</span>
        <span className="text-xs text-muted">{text.length}/2000</span>
      </div>

      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="bg-accent text-bg font-medium text-sm px-7 py-2.5 rounded-full hover:opacity-85 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
      >
        {loading ? <LoadingDots /> : 'Analyze My Mood ✦'}
      </button>

      {/* Result */}
      {result && !loading && (
        <div className="mt-6 bg-surface border border-border rounded-xl p-5">
          <MoodPill mood={result.mood} score={result.score} />

          <p className="mt-3 text-sm leading-relaxed text-white/70">{result.summary}</p>

          {/* Emotion tags */}
          <div className="flex flex-wrap gap-2 mt-3">
            {result.emotions.map((e) => (
              <span
                key={e}
                className="bg-surface2 border border-border text-muted rounded-full px-3 py-0.5 text-xs"
              >
                {e}
              </span>
            ))}
          </div>

          {/* Score bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted mb-1.5">
              <span>Mood score</span>
              <span>{result.score}/10</span>
            </div>
            <div className="h-1.5 bg-border rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${result.score * 10}%`,
                  background: moodColor(result.mood),
                }}
              />
            </div>
          </div>

          {/* Positives & Stressors */}
          {result.positives.length > 0 && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-happy/5 border border-happy/20 rounded-lg p-3">
                <p className="text-xs text-happy font-medium mb-1.5">✦ What went well</p>
                <ul className="text-xs text-white/60 space-y-1">
                  {result.positives.map((p) => (
                    <li key={p}>· {p}</li>
                  ))}
                </ul>
              </div>
              {result.stressors.length > 0 && (
                <div className="bg-sad/5 border border-sad/20 rounded-lg p-3">
                  <p className="text-xs text-sad font-medium mb-1.5">⚡ What felt heavy</p>
                  <ul className="text-xs text-white/60 space-y-1">
                    {result.stressors.map((s) => (
                      <li key={s}>· {s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
