import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Icon from '../components/icons/Icon'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { useAuth } from '../context/AuthContext'
import { useNotify } from '../context/NotifyContext'
import { errMsg } from '../lib/api'

const DEMO = [
  { role: 'HR / ฝ่ายบุคลากร', u: 'admin', p: 'admin123' },
  { role: 'กรรมการ', u: 'committee1', p: 'test1234' },
  { role: 'ผู้รับการประเมิน', u: 'evaluatee1', p: 'test1234' }
]

export default function LoginView() {
  const { login } = useAuth()
  const notify = useNotify()
  const nav = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!username || !password) { setError('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน'); return }
    setLoading(true)
    try {
      const u = await login(username, password)
      notify.success(`ยินดีต้อนรับ ${u.full_name}`)
      nav('/')
    } catch (err) {
      setError(errMsg(err, 'เข้าสู่ระบบไม่สำเร็จ'))
    } finally {
      setLoading(false)
    }
  }

  const fill = (d) => { setUsername(d.u); setPassword(d.p); setError('') }

  return (
    <div className="auth-wrap">
      <Card glass className="auth-card">
        <div className="auth-logo"><Icon name="award" size={30} /></div>
        <h1 className="text-center" style={{ fontSize: 22 }}>ระบบประเมินบุคลากร</h1>
        <p className="text-center muted mb-24" style={{ fontSize: 13.5 }}>ด้วยเทคโนโลยีสารสนเทศสมัยใหม่</p>

        <form onSubmit={submit}>
          <Input label="ชื่อผู้ใช้" icon="user" value={username} onChange={setUsername} placeholder="username" autoFocus />
          <Input label="รหัสผ่าน" icon="lock" type="password" value={password} onChange={setPassword} placeholder="••••••••" />
          {error && (
            <div className="chip chip-error full mb-16" style={{ justifyContent: 'flex-start', padding: '8px 12px' }}>
              <Icon name="alert-triangle" size={15} /> {error}
            </div>
          )}
          <Button type="submit" block loading={loading} icon="login">เข้าสู่ระบบ</Button>
        </form>

        <p className="text-center mt-16 muted" style={{ fontSize: 13.5 }}>
          ยังไม่มีบัญชี? <Link className="link" to="/register">ลงทะเบียน</Link>
        </p>

        <hr className="divider" />
        <div className="faint text-center mb-8" style={{ fontSize: 12 }}>บัญชีทดสอบ (คลิกเพื่อกรอกอัตโนมัติ)</div>
        <div className="col gap-8">
          {DEMO.map((d) => (
            <button key={d.u} type="button" className="score-opt" onClick={() => fill(d)} style={{ justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>{d.role}</span>
              <span className="faint" style={{ fontSize: 12.5 }}>{d.u} / {d.p}</span>
            </button>
          ))}
        </div>
      </Card>
    </div>
  )
}
