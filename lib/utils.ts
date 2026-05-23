import { MoodType } from './supabase'

export function moodColor(mood: MoodType): string {
  if (mood === 'happy') return '#34D399'
  if (mood === 'sad') return '#F87171'
  return '#FCD34D'
}

export function moodEmoji(mood: MoodType): string {
  if (mood === 'happy') return '😊'
  if (mood === 'sad') return '😔'
  return '😐'
}

export function moodLabel(mood: MoodType): string {
  return mood.charAt(0).toUpperCase() + mood.slice(1)
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function todayStr(): string {
  return new Date().toISOString().split('T')[0]
}

export function getLast30Days(): string[] {
  const days: string[] = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().split('T')[0])
  }
  return days
}
