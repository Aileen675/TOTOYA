import axios from 'axios'

/**
 * axios instance กลางของทั้งแอป
 * - baseURL '/api' (proxy ไป backend ผ่าน vite.config / nginx)
 * - withCredentials: ส่ง httpOnly cookie (JWT) อัตโนมัติทุก request
 */
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true
})

// token หมดอายุ/ไม่ผ่าน (401) → ล้าง session แล้วเด้งไปหน้า login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !location.pathname.startsWith('/login')) {
      localStorage.removeItem('user')
      location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ดึงข้อความ error จาก response แบบสั้น ๆ (ใช้ทั่วแอป)
export const errMsg = (e, fallback = 'เกิดข้อผิดพลาด') => e?.response?.data?.message || fallback
