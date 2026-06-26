import { useEffect, useState, useCallback } from 'react'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import { useConfirm } from '../../context/ConfirmContext'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import Card, { CardBody } from '../../components/ui/Card'
import Table from '../../components/ui/Table'
import Tabs from '../../components/ui/Tabs'
import Avatar from '../../components/ui/Avatar'

const ROLE_TABS = [
  { key: 'committee', label: 'กรรมการ' },
  { key: 'evaluatee', label: 'ผู้รับการประเมิน' },
]

const BLANK = { username: '', full_name: '', email: '', phone: '', department: '', position: '', password: '' }

export default function UserManageView() {
  const notify = useNotify()
  const confirm = useConfirm()

  const [tab, setTab] = useState('committee')
  const [search, setSearch] = useState('')
  const [lists, setLists] = useState({ committee: [], evaluatee: [] })
  const [counts, setCounts] = useState({ committee: 0, evaluatee: 0 })
  const [loading, setLoading] = useState(false)

  // create / edit modal
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(BLANK)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // reset password modal
  const [pwOpen, setPwOpen] = useState(false)
  const [pwUser, setPwUser] = useState(null)
  const [newPassword, setNewPassword] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwSaving, setPwSaving] = useState(false)

  // per-row delete loading
  const [deletingId, setDeletingId] = useState(null)

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const isEdit = editId != null

  const loadTab = useCallback(async (role, term) => {
    setLoading(true)
    try {
      const q = term && term.trim() ? `&search=${encodeURIComponent(term.trim())}` : ''
      const { data } = await api.get(`/users?role=${role}${q}`)
      const rows = data.data || []
      setLists((m) => ({ ...m, [role]: rows }))
      setCounts((c) => ({ ...c, [role]: rows.length }))
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setLoading(false)
    }
  }, [notify])

  // reload current tab when tab or search changes (debounced)
  useEffect(() => {
    const t = setTimeout(() => { loadTab(tab, search) }, 300)
    return () => clearTimeout(t)
  }, [tab, search, loadTab])

  // ---- create / edit ----
  const openCreate = () => {
    setEditId(null)
    setForm(BLANK)
    setErrors({})
    setOpen(true)
  }
  const openEdit = (u) => {
    setEditId(u.id)
    setForm({
      username: u.username || '',
      full_name: u.full_name || '',
      email: u.email || '',
      phone: u.phone || '',
      department: u.department || '',
      position: u.position || '',
      password: '',
    })
    setErrors({})
    setOpen(true)
  }

  const onSave = async () => {
    const e = {}
    if (!form.full_name.trim()) e.full_name = 'กรุณากรอกชื่อ-สกุล'
    if (!isEdit) {
      if (!form.username.trim()) e.username = 'กรุณากรอกชื่อผู้ใช้'
      if (!form.password) e.password = 'กรุณากรอกรหัสผ่าน'
    }
    setErrors(e)
    if (Object.keys(e).length) return

    setSaving(true)
    try {
      if (isEdit) {
        await api.put(`/users/${editId}`, {
          email: form.email,
          full_name: form.full_name,
          phone: form.phone,
          department: form.department,
          position: form.position,
          role: tab,
        })
        notify.success('แก้ไขผู้ใช้สำเร็จ')
      } else {
        await api.post('/auth/register', {
          username: form.username,
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          department: form.department,
          position: form.position,
          password: form.password,
          role: tab,
        })
        notify.success('เพิ่มผู้ใช้สำเร็จ')
      }
      setOpen(false)
      loadTab(tab, search)
    } catch (err) {
      notify.error(errMsg(err))
    } finally {
      setSaving(false)
    }
  }

  // ---- delete ----
  const remove = async (u) => {
    const ok = await confirm({
      title: 'ลบผู้ใช้',
      message: `ต้องการลบผู้ใช้ "${u.full_name}" หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`,
      confirmText: 'ลบ',
      danger: true,
    })
    if (!ok) return
    setDeletingId(u.id)
    try {
      await api.delete(`/users/${u.id}`)
      notify.success('ลบผู้ใช้สำเร็จ')
      loadTab(tab, search)
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setDeletingId(null)
    }
  }

  // ---- reset password ----
  const openResetPw = (u) => {
    setPwUser(u)
    setNewPassword('')
    setPwError('')
    setPwOpen(true)
  }
  const saveResetPw = async () => {
    if (!newPassword) { setPwError('กรุณากรอกรหัสผ่านใหม่'); return }
    const ok = await confirm({
      title: 'รีเซ็ตรหัสผ่าน',
      message: `ต้องการตั้งรหัสผ่านใหม่ให้ "${pwUser?.full_name}" หรือไม่?`,
      confirmText: 'รีเซ็ต',
      danger: true,
    })
    if (!ok) return
    setPwSaving(true)
    try {
      await api.put(`/users/${pwUser.id}/password`, { new_password: newPassword })
      notify.success('รีเซ็ตรหัสผ่านสำเร็จ')
      setPwOpen(false)
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setPwSaving(false)
    }
  }

  const data = lists[tab] || []

  const columns = [
    {
      key: 'full_name',
      title: 'ชื่อ-สกุล',
      render: (r) => (
        <div className="flex center gap-12" style={{ minWidth: 0 }}>
          <Avatar name={r.full_name} size={36} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600 }}>{r.full_name}</div>
            <div className="faint" style={{ fontSize: 12.5 }}>@{r.username}</div>
          </div>
        </div>
      ),
    },
    { key: 'email', title: 'อีเมล', render: (r) => <span className="muted">{r.email || '-'}</span> },
    { key: 'phone', title: 'เบอร์โทร', render: (r) => <span className="muted">{r.phone || '-'}</span> },
    { key: 'department', title: 'แผนก', render: (r) => <span className="muted">{r.department || '-'}</span> },
    { key: 'position', title: 'ตำแหน่ง', render: (r) => <span className="muted">{r.position || '-'}</span> },
    {
      key: 'actions',
      title: 'จัดการ',
      align: 'right',
      render: (r) => (
        <div className="flex gap-8" style={{ justifyContent: 'flex-end' }}>
          <Button size="sm" variant="ghost" icon="pencil" onClick={() => openEdit(r)} title="แก้ไข" />
          <Button size="sm" variant="soft" icon="key" onClick={() => openResetPw(r)} title="รีเซ็ตรหัสผ่าน" />
          <Button size="sm" variant="danger" icon="trash" loading={deletingId === r.id} onClick={() => remove(r)} title="ลบ" />
        </div>
      ),
    },
  ]

  const tabs = ROLE_TABS.map((t) => ({ ...t, count: counts[t.key] }))

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">จัดการผู้ใช้</h1>
          <div className="page-sub">เพิ่มรายชื่อกรรมการผู้ประเมิน และจัดการข้อมูลผู้รับการประเมิน</div>
        </div>
        <Button icon="user-plus" onClick={openCreate}>เพิ่มผู้ใช้</Button>
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      <Card className="mt-16">
        <CardBody>
          <div className="mb-16" style={{ maxWidth: 360 }}>
            <Input icon="search" placeholder="ค้นหาชื่อ หรือชื่อผู้ใช้..." value={search} onChange={setSearch} />
          </div>
          <Table columns={columns} data={data} loading={loading} empty="ไม่พบข้อมูลผู้ใช้" />
        </CardBody>
      </Card>

      {/* create / edit modal */}
      <Modal
        open={open}
        title={isEdit ? 'แก้ไขผู้ใช้' : 'เพิ่มผู้ใช้ใหม่'}
        onClose={() => setOpen(false)}
        footer={<>
          <Button variant="ghost" onClick={() => setOpen(false)}>ยกเลิก</Button>
          <Button icon="save" loading={saving} onClick={onSave}>{isEdit ? 'บันทึก' : 'เพิ่ม'}</Button>
        </>}
      >
        <Input
          label="ชื่อ-สกุล"
          value={form.full_name}
          onChange={(v) => setField('full_name', v)}
          error={errors.full_name}
          required
          autoFocus
        />
        {!isEdit && (
          <div className="grid grid-2">
            <Input
              label="ชื่อผู้ใช้"
              icon="user"
              value={form.username}
              onChange={(v) => setField('username', v)}
              error={errors.username}
              required
            />
            <Input
              label="รหัสผ่าน"
              type="password"
              icon="lock"
              value={form.password}
              onChange={(v) => setField('password', v)}
              error={errors.password}
              required
            />
          </div>
        )}
        <Input label="อีเมล" type="email" icon="mail" value={form.email} onChange={(v) => setField('email', v)} />
        <div className="grid grid-3">
          <Input label="เบอร์โทร" icon="phone" value={form.phone} onChange={(v) => setField('phone', v)} />
          <Input label="แผนก" icon="building" value={form.department} onChange={(v) => setField('department', v)} />
          <Input label="ตำแหน่ง" value={form.position} onChange={(v) => setField('position', v)} />
        </div>
      </Modal>

      {/* reset password modal */}
      <Modal
        open={pwOpen}
        title="รีเซ็ตรหัสผ่าน"
        onClose={() => setPwOpen(false)}
        footer={<>
          <Button variant="ghost" onClick={() => setPwOpen(false)}>ยกเลิก</Button>
          <Button variant="danger" icon="key" loading={pwSaving} onClick={saveResetPw}>รีเซ็ตรหัสผ่าน</Button>
        </>}
      >
        <div className="muted mb-16">
          ตั้งรหัสผ่านใหม่ให้กับ <strong>{pwUser?.full_name}</strong> (@{pwUser?.username})
        </div>
        <Input
          label="รหัสผ่านใหม่"
          type="password"
          icon="lock"
          value={newPassword}
          onChange={(v) => { setNewPassword(v); setPwError('') }}
          error={pwError}
          required
          autoFocus
        />
      </Modal>
    </div>
  )
}
