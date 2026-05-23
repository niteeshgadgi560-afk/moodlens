'use client'

import { useEffect, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { supabase, JournalEntry } from '@/lib/supabase'
import { getLast30Days, formatDate, moodColor } from '@/lib/utils'
import { LoadingDots } from './LoadingDots'
import { LoadingDots as LD } from './LoadingDots'
import { MoodPill } from './MoodPill'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Filler)

interface Props {
  userId: string
}

interface InsightsState {
  happyInsight: string
  sadInsight: string
  dominantMood: 'happy' | 'sad' | 'neutral'
  patternNote: string
}

export function MoodDashboard({ userId }: Props) {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [insights, setInsights] = useState<InsightsState | null>(null)
  const [loadingEntries, setLoadingEntries] = useState(true)
  const [loadingInsights, setLoadingInsights] = useState(false)
  const [insightError, setInsightError] = useState('')

  useEffect(() => {
    async function load() {
      const { data: entriesData } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: true })
        .limit(30)

      setEntries(entriesData || [])

      // Try loading cached insights
      const { data: insightData } = await supabase
        .from('insights')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (insightData) {
        setInsights({
          happyInsight: insightData.happy_insight,
          sadInsight: insightData.sad_insight,
          dominantMood: insightData.dominant_mood,
          patternNote: insightData.pattern_note,
        })
      }

      setLoadingEntries(false)
    }
    load()
  }, [userId])

  async function generateInsights() {
    if (entries.length < 3) {
      setInsightError('Add at least 3 journal entries first!')
      return
    }
    setInsightError('')
    setLoadingInsights(true)

    try {
      const res = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      // Save to Supabase
      await supabase.from('insights').upsert(
        {
          user_id: userId,
          happy_insight: data.happyInsight,
          sad_insight: data.sadInsight,
          dominant_mood: data.dominantMood,
          pattern_note: data.patternNote,
          generated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )

      setInsights(data)
    } catch (e: unknown) {
      setInsightError(e instanceof Error ? e.message : 'Failed to generate. Try again.')
    } finally {
      setLoadingInsights(false)
    }
  }

  if (loadingEntries) {
    return (
      <div className="flex items-center justify-center py-16">
        <LoadingDots />
      </div>
    )
  }

  // Build chart data
  const last30 = getLast30Days()
  const entryMap: Record<string, JournalEntry> = {}
  entries.forEach((e) => { entryMap[e.date] = e })

  const labels = last30.map((d) =>
    new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  )
  const scores = last30.map((d) => entryMap[d]?.score ?? null)
  const barColors = last30.map((d) =>
    entryMap[d] ? moodColor(entryMap[d].mood) : 'rgba(42,42,58,0.6)'
  )

  const filledCount = last30.filter((d) => entryMap[d]).length

  // Mood counts
  const happyCount = entries.filter((e) => e.mood === 'happy').length
  const sadCount = entries.filter((e) => e.mood === 'sad').length
  const neutralCount = entries.filter((e) => e.mood === 'neutral').length
  const avgScore =
    entries.length > 0
      ? Math.round((entries.reduce((a, b) => a + b.score, 0) / entries.length) * 10) / 10
      : 0

  return (
    <div>
      {/* Streak dots */}
      <div className="mb-6">
        <p className="text-xs text-muted mb-2">{filledCount}/30 days logged</p>
        <div className="flex flex-wrap gap-1.5">
          {last30.map((d) => {
            const entry = entryMap[d]
            return (
              <div
                key={d}
                title={entry ? `${formatDate(d)}: ${entry.mood} (${entry.score}/10)` : formatDate(d)}
                className="w-5 h-5 rounded-[4px] cursor-default"
                style={{ background: entry ? moodColor(entry.mood) : '#2A2A3A' }}
              />
            )
          })}
        </div>
      </div>

      {/* Stats row */}
      {entries.length > 0 && (
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Entries', value: filledCount },
            { label: 'Avg score', value: avgScore },
            { label: '😊 Happy days', value: happyCount },
            { label: '😔 Hard days', value: sadCount },
          ].map((s) => (
            <div key={s.label} className="bg-surface border border-border rounded-xl p-3">
              <p className="text-xs text-muted mb-1">{s.label}</p>
              <p className="text-xl font-medium">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Bar chart */}
      <div className="bg-surface border border-border rounded-xl p-5 mb-6">
        <p className="text-xs text-muted mb-4">Mood score — last 30 days</p>
        {entries.length === 0 ? (
          <p className="text-sm text-muted italic text-center py-10">
            Journal for a few days to see your mood chart.
          </p>
        ) : (
          <div style={{ position: 'relative', height: '220px' }}>
            <Bar
              data={{
                labels,
                datasets: [
                  {
                    label: 'Mood score',
                    data: scores,
                    backgroundColor: barColors,
                    borderRadius: 5,
                    borderSkipped: false,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: (ctx) =>
                        ctx.raw !== null ? `Score: ${ctx.raw}/10` : 'No entry',
                    },
                  },
                },
                scales: {
                  y: {
                    min: 0,
                    max: 10,
                    ticks: { color: '#8884A0', stepSize: 2 },
                    grid: { color: 'rgba(255,255,255,0.04)' },
                  },
                  x: {
                    ticks: { color: '#8884A0', maxRotation: 45, autoSkip: true, maxTicksLimit: 10 },
                    grid: { display: false },
                  },
                },
              }}
            />
          </div>
        )}
      </div>

      {/* Insights */}
      {insights ? (
        <>
          {insights.patternNote && (
            <div className="bg-accent/5 border border-accent/20 rounded-xl px-4 py-3 mb-4 text-sm text-white/60 italic">
              💡 {insights.patternNote}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <div className="bg-surface border border-border rounded-xl p-4">
              <p className="text-xs text-happy font-medium mb-2">🌟 What lifts your mood</p>
              <p className="text-sm text-white/70 leading-relaxed">{insights.happyInsight}</p>
            </div>
            <div className="bg-surface border border-border rounded-xl p-4">
              <p className="text-xs text-accent font-medium mb-2">🌿 When you feel low, try</p>
              <p className="text-sm text-white/70 leading-relaxed">{insights.sadInsight}</p>
            </div>
          </div>
        </>
      ) : (
        entries.length >= 3 && (
          <div className="bg-surface border border-border rounded-xl p-5 mb-5 text-center">
            <p className="text-sm text-muted mb-3">
              You have {entries.length} entries — ready for personalized insights!
            </p>
          </div>
        )
      )}

      {insightError && <p className="text-xs text-red-400 mb-3">{insightError}</p>}

      <button
        onClick={generateInsights}
        disabled={loadingInsights || entries.length < 3}
        className="border border-accent text-accent text-sm px-6 py-2.5 rounded-full hover:bg-accent/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {loadingInsights ? (
          <span className="flex items-center gap-2">
            <LD /> Analyzing patterns...
          </span>
        ) : insights ? (
          'Regenerate Insights ✦'
        ) : (
          'Generate Personalized Insights ✦'
        )}
      </button>
    </div>
  )
}
