export default function Spinner({ className = '' }) {
  return <span className={`spinner ${className}`} role="status" aria-label="กำลังโหลด" />
}

export function Loading({ text = 'กำลังโหลด...' }) {
  return (
    <div className="loading-box col center gap-12">
      <Spinner />
      <span className="muted">{text}</span>
    </div>
  )
}
