/** <ProgressBar value={75} /> — value 0-100 */
export default function ProgressBar({ value = 0, large = false, showLabel = false }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div className="flex center gap-12">
      <div className={`progress ${large ? 'progress-lg' : ''} grow`}>
        <div className="progress-bar" style={{ width: `${pct}%` }} />
      </div>
      {showLabel && <span style={{ fontWeight: 700, fontSize: 13, minWidth: 38, textAlign: 'right' }}>{pct}%</span>}
    </div>
  )
}

/** วงกลมความคืบหน้า */
export function RingProgress({ value = 0, size = 120, stroke = 10 }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="ring-progress" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#ringgrad)" strokeWidth={stroke}
          strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
        <defs>
          <linearGradient id="ringgrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--primary)" />
            <stop offset="100%" stopColor="var(--secondary)" />
          </linearGradient>
        </defs>
      </svg>
      <span className="ring-label">{pct}%</span>
    </div>
  )
}
