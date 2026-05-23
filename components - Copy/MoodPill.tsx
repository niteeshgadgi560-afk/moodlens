import { MoodType } from '@/lib/supabase'
import { moodEmoji, moodLabel, moodColor } from '@/lib/utils'
import clsx from 'clsx'

interface MoodPillProps {
  mood: MoodType
  score?: number
  size?: 'sm' | 'md'
}

export function MoodPill({ mood, score, size = 'md' }: MoodPillProps) {
  const color = moodColor(mood)

  const bgStyle = {
    happy: 'bg-happy/10 border-happy/30 text-happy',
    sad: 'bg-sad/10 border-sad/30 text-sad',
    neutral: 'bg-neutral/10 border-neutral/30 text-neutral',
  }[mood]

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        bgStyle,
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-sm'
      )}
    >
      {moodEmoji(mood)} {moodLabel(mood)}
      {score !== undefined && (
        <span className="opacity-60 ml-0.5">· {score}/10</span>
      )}
    </span>
  )
}
