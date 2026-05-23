export function Skeleton({ w = '100%', h = 18, radius = 6, style = {} }) {
  return (
    <div className="skeleton" style={{ width: w, height: h, borderRadius: radius, ...style }} />
  )
}

export function StatCardSkeleton() {
  return (
    <div className="stat-card">
      <Skeleton h={11} w="60%" style={{ marginBottom: 10 }} />
      <Skeleton h={32} w="50%" style={{ marginBottom: 8 }} />
      <Skeleton h={11} w="40%" />
    </div>
  )
}

export function TaskSkeleton() {
  return (
    <div style={{ display:'flex', gap:12, alignItems:'center', padding:'12px 14px', background:'var(--bg3)', borderRadius:'var(--radius-sm)', marginBottom:8 }}>
      <Skeleton w={22} h={22} radius={6} />
      <div style={{ flex:1 }}>
        <Skeleton h={14} w="60%" style={{ marginBottom:6 }} />
        <Skeleton h={11} w="40%" />
      </div>
      <Skeleton h={22} w={60} radius={20} />
    </div>
  )
}
