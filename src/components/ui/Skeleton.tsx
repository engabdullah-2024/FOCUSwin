'use client'

export function TaskSkeleton() {
  return (
    <div
      className="skeleton"
      style={{
        height: 72,
        marginBottom: 10,
        borderRadius: 'var(--radius)',
      }}
    />
  )
}

export function CardSkeleton() {
  return (
    <div
      className="skeleton"
      style={{
        height: 120,
        borderRadius: 'var(--radius)',
      }}
    />
  )
}