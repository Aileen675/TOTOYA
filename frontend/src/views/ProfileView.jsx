import { useState } from 'react'
import Card, { CardHeader, CardBody } from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Avatar from '../components/ui/Avatar'
import Chip from '../components/ui/Chip'
import { useAuth } from '../context/AuthContext'
import { useNotify } from '../context/NotifyContext'
import { api, errMsg } from '../lib/api'
import { roleLabel, roleColor } from '../lib/format'

export default function ProfileView() {
  const { user, setUser } = useAuth()
  const notify = useNotify()

  const [p, setP] = useState({
    full_name: user?.full_name || '', email: user?.email || '',
    phone: user?.phone || '', department: user?.department || '', position: user?.position || ''
  })
  const [savingP, setSavingP] = useState(false)
  const setField = (k) => (v) => setP((s) => ({ ...s, [k]: v }))

  const saveProfile = async (e) => {
    e.preventDefault()
    setSavingP(true)
    try {
      await api.put('/users/profile', p)
      setUser({ ...user, ...p })
      notify.success('บันทึกข้อมูลส่วนตัวสำเร็จ')
    } catch (err) { notify.error(errMsg(err)) } finally { setSavingP(false) }
  }

  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm: '' })
  const [savingPw, setSavingPw] = useState(false)
  const [pwErr, setPwErr] = useState({})
  const setPwField = (k) => (v) => setPw((s) => ({ ...s, [k]: v }))

  const savePassword = async (e) => {
    e.preventDefault()
    const er = {}
    if (!pw.current_password) er.current_password = 'กรุณากรอกรหัสผ่านเดิม'
    if (!pw.new_password || pw.new_password.length < 6) er.new_password = 'รหัสผ่านใหม่อย่างน้อย 6 ตัวอักษร'
    if (pw.confirm !== pw.new_password) er.confirm = 'รหัสผ่านไม่ตรงกัน'
    setPwErr(er)
    if (Object.keys(er).length) return
    setSavingPw(true)
    try {
      await api.put('/users/me/password', { current_password: pw.current_password, new_password: pw.new_password })
      notify.success('เปลี่ยนรหัสผ่านสำเร็จ')
      setPw({ current_password: '', new_password: '', confirm: '' })
    } catch (err) { notify.error(errMsg(err)) } finally { setSavingPw(false) }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">โปรไฟล์ของฉัน</h1>
          <div className="page-sub">แก้ไขข้อมูลส่วนตัวและรหัสผ่าน</div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr', maxWidth: 720 }}>
        <Card>
          <CardBody>
            <div className="flex center gap-16 mb-24">
              <Avatar name={user?.full_name} size={64} />
              <div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{user?.full_name}</div>
                <div className="flex center gap-8 mt-8">
                  <Chip color={roleColor(user?.role)} dot>{roleLabel(user?.role)}</Chip>
                  <span className="faint" style={{ fontSize: 13 }}>@{user?.username}</span>
                </div>
              </div>
            </div>
            <form onSubmit={saveProfile}>
              <div className="grid grid-2">
                <Input label="ชื่อ-สกุล" value={p.full_name} onChange={setField('full_name')} required />
                <Input label="อีเมล" type="email" value={p.email} onChange={setField('email')} icon="mail" />
                <Input label="เบอร์โทร" value={p.phone} onChange={setField('phone')} icon="phone" />
                <Input label="หน่วยงาน/แผนก" value={p.department} onChange={setField('department')} icon="building" />
                <Input label="ตำแหน่ง" value={p.position} onChange={setField('position')} />
              </div>
              <Button type="submit" icon="save" loading={savingP}>บันทึกข้อมูล</Button>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="เปลี่ยนรหัสผ่าน" />
          <CardBody>
            <form onSubmit={savePassword}>
              <Input label="รหัสผ่านเดิม" type="password" value={pw.current_password} onChange={setPwField('current_password')} error={pwErr.current_password} icon="lock" required />
              <div className="grid grid-2">
                <Input label="รหัสผ่านใหม่" type="password" value={pw.new_password} onChange={setPwField('new_password')} error={pwErr.new_password} required />
                <Input label="ยืนยันรหัสผ่านใหม่" type="password" value={pw.confirm} onChange={setPwField('confirm')} error={pwErr.confirm} required />
              </div>
              <Button type="submit" variant="secondary" icon="key" loading={savingPw}>เปลี่ยนรหัสผ่าน</Button>
            </form>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
