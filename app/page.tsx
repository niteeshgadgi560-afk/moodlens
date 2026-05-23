'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { JournalForm } from '@/components/JournalForm'
import { HistoryList } from '@/components/HistoryList'
import { MoodDashboard } from '@/components/MoodDashboard'
import { LoadingDots } from '@/components/LoadingDots'
import type { User } from '@supabase/supabase-js'

type Tab = 'journal' | 'history' | 'insights'

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('journal')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [authError, setAuthError] = useState('')
  const [authSubmitting, setAuthSubmitting] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      setAuthLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault()
    setAuthError('')
    setAuthSubmitting(true)
    try {
      if (authMode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (e: unknown) {
      setAuthError(e instanceof Error ? e.message : 'Authentication failed')
    } finally {
      setAuthSubmitting(false)
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingDots />
      </div>
    )
  }

  // ── Auth Screen ──────────────────────────────────────────────────────────
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <h1 className="font-serif italic text-3xl text-accent mb-2 text-center">MoodLens</h1>
          <p className="text-muted text-sm text-center mb-8">AI-powered journal & mood analyzer</p>

          <div className="bg-surface border border-border rounded-2xl p-6">
            <div className="flex gap-2 mb-6">
              {(['login', 'signup'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => { setAuthMode(mode); setAuthError('') }}
                  className={`flex-1 text-sm py-2 rounded-full transition-all ${
                    authMode === mode
                      ? 'bg-accent text-bg font-medium'
                      : 'text-muted hover:text-white'
                  }`}
                >
                  {mode === 'login' ? 'Sign in' : 'Create account'}
                </button>
              ))}
            </div>

            <form onSubmit={handleAuth} className="flex flex-col gap-3">
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-surface2 border border-border rounded-xl px-4 py-2.5 text-sm placeholder:text-muted/40 focus:outline-none focus:border-accent transition-colors"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="bg-surface2 border border-border rounded-xl px-4 py-2.5 text-sm placeholder:text-muted/40 focus:outline-none focus:border-accent transition-colors"
              />
              {authError && <p className="text-xs text-red-400">{authError}</p>}
              <button
                type="submit"
                disabled={authSubmitting}
                className="bg-accent text-bg font-medium text-sm py-2.5 rounded-full hover:opacity-85 disabled:opacity-40 transition-opacity mt-1"
              >
                {authSubmitting ? <LoadingDots /> : authMode === 'login' ? 'Sign in' : 'Create account'}
              </button>
            </form>
          </div>

          <p className="text-xs text-muted/40 text-center mt-4">
            Your journal is private and only visible to you.
          </p>
        </div>
      </div>
    )
  }

  // ── App Screen ───────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-20">
      {/* Header */}
      <div className="flex items-baseline justify-between border-b border-border pb-5 mb-7">
        <div className="flex items-baseline gap-3">
          <h1 className="font-serif italic text-2xl text-accent">MoodLens</h1>
          <span className="text-xs text-muted hidden sm:block">AI mood & journal analyzer</span>
        </div>
        <button
          onClick={handleSignOut}
          className="text-xs text-muted hover:text-white transition-colors"
        >
          Sign out
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8">
        {([
          { id: 'journal', label: '✦ Today' },
          { id: 'history', label: 'History' },
          { id: 'insights', label: '30-Day Insights' },
        ] as { id: Tab; label: string }[]).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`text-sm px-4 py-1.5 rounded-full border transition-all ${
              tab === t.id
                ? 'bg-accent border-accent text-bg font-medium'
                : 'border-border text-muted hover:border-accent hover:text-accent'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'journal' && <JournalForm userId={user.id} />}
      {tab === 'history' && <HistoryList userId={user.id} />}
      {tab === 'insights' && <MoodDashboard userId={user.id} />}
    </div>
  )
}
