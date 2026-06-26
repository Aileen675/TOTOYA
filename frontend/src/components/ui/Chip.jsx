import { statusLabel, statusColor } from '../../lib/format'

/** <Chip color="success">ข้อความ</Chip> — dot=true ใส่จุดสี */
export default function Chip({ children, color = 'grey', dot = false, className = '' }) {
  return (
    <span className={`chip chip-${color} ${className}`}>
      {dot && <span className="chip-dot" />}
      {children}
    </span>
  )
}

/** ชิปสถานะการประเมิน (pending/in_progress/completed) */
export function StatusChip({ status }) {
  return <Chip color={statusColor(status)} dot>{statusLabel(status)}</Chip>
}
