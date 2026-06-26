import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * ป้องกัน route — ต้องล็อกอิน + (ถ้าระบุ role) ต้องตรงบทบาท
 * <RoleRoute role="hr"><AppLayout/></RoleRoute>
 */
export default function RoleRoute({ role, children }) {
  const { isAuthenticated, user } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role && user?.role !== role) return <Navigate to="/" replace />
  return children
}

/** เฉพาะผู้ที่ยังไม่ล็อกอิน (login/register) */
export function GuestRoute({ children }) {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/" replace />
  return children
}
