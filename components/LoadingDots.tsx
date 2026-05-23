'use client'

export function LoadingDots() {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="w-1.5 h-1.5 rounded-full bg-accent dot-1" />
      <span className="w-1.5 h-1.5 rounded-full bg-accent dot-2" />
      <span className="w-1.5 h-1.5 rounded-full bg-accent dot-3" />
    </span>
  )
}
