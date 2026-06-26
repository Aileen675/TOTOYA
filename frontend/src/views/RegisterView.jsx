import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Icon from '../components/icons/Icon'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { useAuth } from '../context/AuthContext'
import { useNotify } from '../context/NotifyContext'
import { errMsg } from '../lib/api'

const BLANK = { username: '', password: '', confirm: '', full_name: '', email: '', phone: '', department: '', position: '' }

export default function RegisterView() {
  const { register } = useAuth()
  const notify = useNotify()
  const nav = useNavigate()
  const [f, setF] = useState(BLANK)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }))

  const validate = () => {
    const e = {}
    if (!f.username || f.username.length < 3) e.username = 'ชื่อผู้ใช้อย่างน้อย 3 ตัวอักษร'
    if (!f.full_name) e.full_name = 'กรุณากรอกชื่อ-สกุล'
    if (!f.password || f.password.length < 6) e.password = 'รหัสผ่านอย่างน้อย 6 ตัวอักษร'
    if (f.confirm !== f.password) e.confirm = 'รหัสผ่านไม่ตรงกัน'
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'รูปแบบอีเมลไม่ถูกต้อง'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const { confirm, ...payload } = f
      await register({ ...payload, role: 'evaluatee' })
      notify.success('ลงทะเบียนสำเร็จ! กรุณาเข้าสู่ระบบ')
      nav('/login')
    } catch (err) {
      notify.error(errMsg(err, 'ลงทะเบียนไม่สำเร็จ'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrap">
      <Card glass className="auth-card" style={{ maxWidth: 540 }}>
        <div className="auth-logo"><Icon name="user-plus" size={28} /></div>
        <h1 className="text-center" style={{ fontSize: 21 }}>ลงทะเบียนผู้ใช้งาน</h1>
        <p className="text-center muted mb-24" style={{ fontSize: 13.5 }}>สำหรับผู้รับการประเมิน</p>

        <form onSubmit={submit}>
          <div className="grid grid-2">
            <Input label="ชื่อผู้ใช้" value={f.username} onChange={set('username')} error={errors.username} required />
            <Input label="ชื่อ-สกุล" value={f.full_name} onChange={set('full_name')} error={errors.full_name} required />
            <Input label="รหัสผ่าน" type="password" value={f.password} onChange={set('password')} error={errors.password} required />
            <Input label="ยืนยันรหัสผ่าน" type="password" value={f.confirm} onChange={set('confirm')} error={errors.confirm} required />
            <Input label="อีเมล" type="email" value={f.email} onChange={set('email')} error={errors.email} />
            <Input label="เบอร์โทร" value={f.phone} onChange={set('phone')} />
            <Input label="หน่วยงาน/แผนก" value={f.department} onChange={set('department')} />
            <Input label="ตำแหน่ง" value={f.position} onChange={set('position')} />
          </div>
          <Button type="submit" block loading={loading} icon="check" className="mt-8">ลงทะเบียน</Button>
        </form>

        <p className="text-center mt-16 muted" style={{ fontSize: 13.5 }}>
          มีบัญชีอยู่แล้ว? <Link className="link" to="/login">เข้าสู่ระบบ</Link>
        </p>
      </Card>
    </div>
  )
}
