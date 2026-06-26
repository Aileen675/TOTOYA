import { useEffect, useState, useCallback } from 'react'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import { useConfirm } from '../../context/ConfirmContext'
import Button from '../../components/ui/Button'
import Select from '../../components/ui/Select'
import Modal from '../../components/ui/Modal'
import Card, { CardBody } from '../../components/ui/Card'
import Table from '../../components/ui/Table'
import Chip, { StatusChip } from '../../components/ui/Chip'

const ROLE_OPTIONS = [
  { value: 'chairman', label: 'ประธาน' },
  { value: 'member', label: 'กรรมการร่วม' },
]
const BLANK = { period_id: '', committee_id: '', evaluatee_id: '', committee_role: 'member' }

export default function AssignCommitteeView() {
  const notify = useNotify()
  const confirm = useConfirm()

  const [periods, setPeriods] = useState([])
  const [periodId, setPeriodId] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)

  const [committees, setCommittees] = useState([])
  const [evaluatees, setEvaluatees] = useState([])

  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(BLANK)
  const [errors, setErrors] = useState({})

  // โหลดตัวเลือกหลัก: รอบประเมิน + กรรมการ + ผู้รับการประเมิน
  const loadMasters = useCallback(async () => {
    try {
      const [pRes, cRes, eRes] = await Promise.all([
        api.get('/evaluations'),
        api.get('/users?role=committee'),
        api.get('/users?role=evaluatee'),
      ])
      const ps = pRes.data.data || []
      setPeriods(ps)
      setCommittees(cRes.data.data || [])
      setEvaluatees(eRes.data.data || [])
      // ค่าเริ่มต้น = รอบที่ is_active หรือรอบแรก
      const active = ps.find((p) => p.is_active) || ps[0]
      if (active) setPeriodId(String(active.id))
    } catch (e) {
      notify.error(errMsg(e))
    }
  }, [notify])

  // โหลดการมอบหมายตามรอบที่เลือก
  const loadAssignments = useCallback(async (pid) => {
    if (!pid) { setItems([]); return }
    setLoading(true)
    try {
      const { data } = await api.get(`/assignments?period_id=${pid}`)
      setItems(data.data || [])
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setLoading(false)
    }
  }, [notify])

  useEffect(() => { loadMasters() }, [loadMasters])
  useEffect(() => { loadAssignments(periodId) }, [periodId, loadAssignments])

  const periodOptions = periods.map((p) => ({ value: String(p.id), label: p.title }))
  const committeeOptions = committees.map((u) => ({ value: String(u.id), label: u.full_name }))
  const evaluateeOptions = evaluatees.map((u) => ({ value: String(u.id), label: u.full_name }))

  const openCreate = () => {
    setErrors({})
    setForm({ ...BLANK, period_id: periodId })
    setOpen(true)
  }

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const onSave = async () => {
    const e = {}
    if (!form.period_id) e.period_id = 'กรุณาเลือกรอบประเมิน'
    if (!form.committee_id) e.committee_id = 'กรุณาเลือกกรรมการ'
    if (!form.evaluatee_id) e.evaluatee_id = 'กรุณาเลือกผู้รับการประเมิน'
    setErrors(e)
    if (Object.keys(e).length) return

    setSaving(true)
    try {
      await api.post('/assignments', {
        period_id: form.period_id,
        committee_id: form.committee_id,
        evaluatee_id: form.evaluatee_id,
        committee_role: form.committee_role,
      })
      notify.success('มอบหมายกรรมการสำเร็จ')
      setOpen(false)
      loadAssignments(periodId)
    } catch (err) {
      notify.error(errMsg(err))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (row) => {
    const ok = await confirm({
      title: 'ลบการมอบหมาย',
      message: `ต้องการลบการมอบหมาย "${row.committee_name}" ให้ประเมิน "${row.evaluatee_name}" หรือไม่?`,
      confirmText: 'ลบ',
      danger: true,
    })
    if (!ok) return
    try {
      await api.delete(`/assignments/${row.id}`)
      notify.success('ลบการมอบหมายสำเร็จ')
      loadAssignments(periodId)
    } catch (e) {
      notify.error(errMsg(e))
    }
  }

  const columns = [
    { key: 'evaluatee_name', title: 'ผู้รับการประเมิน', render: (r) => <span style={{ fontWeight: 600 }}>{r.evaluatee_name}</span> },
    { key: 'committee_name', title: 'กรรมการ', render: (r) => r.committee_name },
    { key: 'committee_role', title: 'บทบาท', align: 'center', render: (r) => (
      <Chip color={r.committee_role === 'chairman' ? 'warning' : 'info'}>
        {r.committee_role === 'chairman' ? 'ประธาน' : 'กรรมการร่วม'}
      </Chip>
    ) },
    { key: 'period_title', title: 'รอบประเมิน', render: (r) => <span className="muted">{r.period_title}</span> },
    { key: 'status', title: 'สถานะ', align: 'center', render: (r) => <StatusChip status={r.status} /> },
    { key: 'actions', title: 'จัดการ', align: 'right', width: 100, render: (r) => (
      <Button size="sm" variant="danger" icon="trash" onClick={() => remove(r)} title="ลบ" />
    ) },
  ]

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">มอบหมายกรรมการ</h1>
          <div className="page-sub">มอบหมายกรรมการให้ประเมินผู้รับการประเมินแต่ละคน</div>
        </div>
        <Button icon="user-plus" onClick={openCreate}>มอบหมายกรรมการ</Button>
      </div>

      <Card>
        <CardBody>
          <div className="mb-16" style={{ maxWidth: 320 }}>
            <Select
              label="รอบประเมิน"
              value={periodId}
              onChange={setPeriodId}
              options={periodOptions}
              placeholder="เลือกรอบประเมิน"
            />
          </div>
          <Table
            columns={columns}
            data={items}
            loading={loading}
            empty="ไม่พบข้อมูลการมอบหมาย"
          />
        </CardBody>
      </Card>

      <Modal
        open={open}
        title="มอบหมายกรรมการ"
        onClose={() => setOpen(false)}
        footer={<>
          <Button variant="ghost" onClick={() => setOpen(false)}>ยกเลิก</Button>
          <Button icon="save" loading={saving} onClick={onSave}>บันทึก</Button>
        </>}
      >
        <Select
          label="รอบประเมิน"
          value={form.period_id}
          onChange={(v) => setField('period_id', v)}
          options={periodOptions}
          placeholder="เลือกรอบประเมิน"
          error={errors.period_id}
          required
        />
        <Select
          label="กรรมการ"
          value={form.committee_id}
          onChange={(v) => setField('committee_id', v)}
          options={committeeOptions}
          placeholder="เลือกกรรมการ"
          error={errors.committee_id}
          required
        />
        <Select
          label="ผู้รับการประเมิน"
          value={form.evaluatee_id}
          onChange={(v) => setField('evaluatee_id', v)}
          options={evaluateeOptions}
          placeholder="เลือกผู้รับการประเมิน"
          error={errors.evaluatee_id}
          required
        />
        <Select
          label="บทบาทกรรมการ"
          value={form.committee_role}
          onChange={(v) => setField('committee_role', v)}
          options={ROLE_OPTIONS}
        />
      </Modal>
    </div>
  )
}
