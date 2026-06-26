/**
 * Format & mapping utilities — รวมศูนย์ (เลี่ยงก๊อปซ้ำหลาย view)
 * color = ชื่อสีที่ map ตรงกับ class .chip-<color> และ .btn-<color>
 */

// ===== สถานะการประเมิน =====
export const STATUS = {
  pending: { label: 'รอดำเนินการ', color: 'grey' },
  in_progress: { label: 'กำลังประเมิน', color: 'warning' },
  completed: { label: 'เสร็จสิ้น', color: 'success' }
}
export const statusLabel = (s) => STATUS[s]?.label || s || '-'
export const statusColor = (s) => STATUS[s]?.color || 'grey'

// ===== บทบาทผู้ใช้ =====
export const ROLE = {
  hr: { label: 'ฝ่ายบุคลากร', color: 'primary', icon: 'shield' },
  evaluatee: { label: 'ผู้รับการประเมิน', color: 'secondary', icon: 'user' },
  committee: { label: 'กรรมการ', color: 'accent', icon: 'gavel' }
}
export const roleLabel = (r) => ROLE[r]?.label || ''
export const roleColor = (r) => ROLE[r]?.color || 'grey'
export const roleIcon = (r) => ROLE[r]?.icon || 'user'

// ===== ระดับคะแนนเฉลี่ย (0-4) =====
export const gradeOf = (score) => {
  const n = Number(score)
  if (n >= 3.5) return { label: 'ดีเยี่ยม', color: 'success' }
  if (n >= 2.5) return { label: 'ดี', color: 'info' }
  if (n >= 1.5) return { label: 'พอใช้', color: 'warning' }
  return { label: 'ปรับปรุง', color: 'error' }
}

// ===== คำอธิบายระดับคะแนน 1-4 (เกณฑ์ 5.1.4) =====
export const DEFAULT_SCORE_LEVELS = [
  'ปฏิบัติได้ต่ำกว่าระดับการปฏิบัติที่คาดหวังมาก',
  'ปฏิบัติได้ต่ำกว่าระดับการปฏิบัติที่คาดหวัง',
  'ปฏิบัติได้ตามระดับการปฏิบัติที่คาดหวัง',
  'ปฏิบัติได้สูงกว่าระดับการปฏิบัติที่คาดหวัง'
]
// score_levels (JSON string จาก DB หรือ null) → array 4 ตัว
export const parseScoreLevels = (raw) => {
  if (!raw) return DEFAULT_SCORE_LEVELS
  try {
    const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
    return Array.isArray(arr) && arr.length === 4 ? arr : DEFAULT_SCORE_LEVELS
  } catch { return DEFAULT_SCORE_LEVELS }
}

// ===== Action ของ activity log =====
export const ACTION = {
  LOGIN: { label: 'เข้าสู่ระบบ', color: 'info' },
  CREATE: { label: 'สร้าง', color: 'success' },
  UPDATE: { label: 'แก้ไข', color: 'warning' },
  DELETE: { label: 'ลบ', color: 'error' },
  SUBMIT: { label: 'ส่งผล', color: 'primary' },
  EXPORT: { label: 'ส่งออก', color: 'secondary' },
  RESTORE: { label: 'กู้คืน', color: 'accent' },
  SEED: { label: 'ติดตั้ง', color: 'grey' }
}
export const actionLabel = (a) => ACTION[a]?.label || a
export const actionColor = (a) => ACTION[a]?.color || 'grey'

// ===== วันที่ =====
export const formatDate = (d) => (d ? new Date(d).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) : '-')
export const formatDateTime = (d) => (d ? new Date(d).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) : '-')
// "x นาทีที่แล้ว"
export const timeAgo = (d) => {
  if (!d) return ''
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000)
  if (s < 60) return 'เมื่อสักครู่'
  if (s < 3600) return `${Math.floor(s / 60)} นาทีที่แล้ว`
  if (s < 86400) return `${Math.floor(s / 3600)} ชั่วโมงที่แล้ว`
  if (s < 604800) return `${Math.floor(s / 86400)} วันที่แล้ว`
  return formatDate(d)
}

// ย่อชื่อเป็นอักษรย่อสำหรับ avatar
export const initials = (name = '') => {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || '?'
}
