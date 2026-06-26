export default function Card({ children, className = '', hover = false, glass = false, onClick, style }) {
  const cls = ['card', hover ? 'hover-card' : '', glass ? 'glass' : '', className].filter(Boolean).join(' ')
  return <div className={cls} onClick={onClick} style={style}>{children}</div>
}

export function CardHeader({ title, children }) {
  return (
    <div className="card-header">
      {title && <div className="card-title">{title}</div>}
      {children}
    </div>
  )
}

export function CardBody({ children, className = '', style }) {
  return <div className={`card-body ${className}`} style={style}>{children}</div>
}

/** การ์ดสรุปตัวเลข (KPI) */
export function StatCard({ icon, value, label, color = 'var(--primary)', onClick }) {
  return (
    <Card hover={!!onClick} onClick={onClick}>
      <div className="stat-card">
        <div className="stat-icon" style={{ background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 70%, #000))` }}>
          {icon}
        </div>
        <div>
          <div className="stat-value">{value}</div>
          <div className="stat-label">{label}</div>
        </div>
      </div>
    </Card>
  )
}
