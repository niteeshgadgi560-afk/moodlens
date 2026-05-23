'use client'

import { useState, useEffect } from 'react'
import { supabase, JournalEntry } from '@/lib/supabase'
import { formatDate, moodColor } from '@/lib/utils'
import { MoodPill } from './MoodPill'
import { LoadingDots } from './LoadingDots'

interface Props {
  userId: string
}

export function HistoryList({ userId }: Props) {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<JournalEntry | null>(null)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false })
        .limit(30)

      setEntries(data || [])
      setLoading(false)
    }
    load()
  }, [userId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted">
        <LoadingDots />
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <p className="text-center py-16 text-muted italic text-sm">
        No entries yet. Start journaling today!
      </p>
    )
  }

  if (selected) {
    return (
      <div>
        <button
          onClick={() => setSelected(null)}
          className="text-sm text-muted hover:text-accent mb-5 transition-colors"
        >
          ← Back to all entries
        </button>

        <p className="text-sm text-muted mb-1">{formatDate(selected.date)}</p>

        <div className="bg-surface border border-border rounded-xl p-5">
          <MoodPill mood={selected.mood} score={selected.score} />
          <p className="mt-4 text-sm leading-relaxed whitespace-pre-wrap text-white/80">
            {selected.text}
          </p>
          <div className="flex flex-wrap gap-2 mt-4">
            {selected.emotions.map((e) => (
              <span
                key={e}
                className="bg-surface2 border border-border text-muted rounded-full px-3 py-0.5 text-xs"
              >
                {e}
              </span>
            ))}
          </div>
          <p className="mt-4 text-sm text-white/50 italic leading-relaxed">{selected.summary}</p>

          {/* Score bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted mb-1.5">
              <span>Mood score</span>
              <span>{selected.score}/10</span>
            </div>
            <div className="h-1.5 bg-border rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${selected.score * 10}%`,
                  background: moodColor(selected.mood),
                }}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry) => (
        <button
          key={entry.id}
          onClick={() => setSelected(entry)}
          className="bg-surface border border-border rounded-xl p-4 text-left hover:border-accent transition-colors group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted">{formatDate(entry.date)}</span>
            <MoodPill mood={entry.mood} score={entry.score} size="sm" />
          </div>
          <p className="text-sm text-muted leading-relaxed line-clamp-2">{entry.text}</p>
          <p className="text-xs text-accent mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            View full entry →
          </p>
        </button>
      ))}
    </div>
  )
}
