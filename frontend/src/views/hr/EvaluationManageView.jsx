import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCrud } from '../../hooks/useCrud'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import { useConfirm } from '../../context/ConfirmContext'
import { formatDate } from '../../lib/format'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import Switch from '../../components/ui/Switch'
import Modal from '../../components/ui/Modal'
import Card, { CardBody } from '../../components/ui/Card'
import Table from '../../components/ui/Table'
import Chip from '../../components/ui/Chip'
import Icon from '../../components/icons/Icon'

const BLANK = { title: '', description: '', start_date: '', end_date: '', is_active: false }

export default function EvaluationManageView() {
  const c = useCrud('/evaluations', BLANK)
  const notify = useNotify()
  const confirm = useConfirm()
  const nav = useNavigate()
  const [search, setSearch] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => { c.load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(
    () => c.items.filter((p) => p.title.toLowerCase().includes(search.toLowerCase())),
    [c.items, search]
  )

  const onSave = async () => {
    const e = {}
    if (!c.form.title) e.title = 'กรุณากรอกชื่อรอบประเมิน'
    if (!c.form.start_date) e.start_date = 'กรุณาเลือกวันเริ่มต้น'
    if (!c.form.end_date) e.end_date = 'กรุณาเลือกวันสิ้นสุด'
    setErrors(e)
    if (Object.keys(e).length) return
    await c.save()
  }

  const toggle = async (row) => {
    const ok = await confirm({
      title: row.is_active ? 'ปิดรอบประเมิน' : 'เปิดรอบประเมิน',
      message: row.is_active ? `ต้องการปิดรอบ "${row.title}" หรือไม่?` : `ต้องการเปิดรอบ "${row.title}" ให้ใช้งานหรือไม่?`,
      confirmText: row.is_active ? 'ปิดรอบ' : 'เปิดรอบ', danger: row.is_active
    })
    if (!ok) return
    try { await api.patch(`/evaluations/${row.id}/toggle`); notify.success('อัปเดตสถานะแล้ว'); c.load() }
    catch (err) { notify.error(errMsg(err)) }
  }

  const columns = [
    { key: 'title', title: 'ชื่อรอบการประเมิน', render: (r) => (
      <div>
        <div style={{ fontWeight: 600 }}>{r.title}</div>
        {r.description && <div className="faint" style={{ fontSize: 12.5 }}>{r.description}</div>}
      </div>
    ) },
    { key: 'period', title: 'ช่วงเวลา', render: (r) => <span className="muted">{formatDate(r.start_date)} – {formatDate(r.end_date)}</span> },
    { key: 'status', title: 'สถานะ', align: 'center', render: (r) => (
      <Chip color={r.is_active ? 'success' : 'grey'} dot>{r.is_active ? 'เปิดอยู่' : 'ปิด'}</Chip>
    ) },
    { key: 'actions', title: 'จัดการ', align: 'right', render: (r) => (
      <div className="flex gap-8" style={{ justifyContent: 'flex-end' }}>
        <Button size="sm" variant="soft" icon="list" onClick={() => nav(`/hr/indicators/${r.id}`)}>หัวข้อ/ตัวชี้วัด</Button>
        <Button size="sm" variant={r.is_active ? 'warning' : 'success'} icon="refresh" onClick={() => toggle(r)} title="เปิด/ปิดรอบ" />
        <Button size="sm" variant="ghost" icon="pencil" onClick={() => c.openEdit(r)} title="แก้ไข" />
        <Button size="sm" variant="danger" icon="trash" onClick={() => c.remove(r.id, { message: `ลบรอบ "${r.title}"? หัวข้อและตัวชี้วัดทั้งหมดจะถูกลบด้วย` })} title="ลบ" />
      </div>
    ) }
  ]

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">รอบการประเมิน</h1>
          <div className="page-sub">สร้างและจัดการรอบการประเมิน เปิด-ปิดรอบ</div>
        </div>
        <Button icon="plus" onClick={() => { setErrors({}); c.openCreate() }}>สร้างรอบใหม่</Button>
      </div>

      <Card>
        <CardBody>
          <div className="mb-16" style={{ maxWidth: 320 }}>
            <Input icon="search" placeholder="ค้นหาชื่อรอบ..." value={search} onChange={setSearch} />
          </div>
          <Table columns={columns} data={filtered} loading={c.loading} />
        </CardBody>
      </Card>

      <Modal
        open={c.open}
        title={c.isEdit ? 'แก้ไขรอบการประเมิน' : 'สร้างรอบการประเมิน'}
        onClose={c.close}
        footer={<>
          <Button variant="ghost" onClick={c.close}>ยกเลิก</Button>
          <Button icon="save" loading={c.saving} onClick={onSave}>{c.isEdit ? 'บันทึก' : 'สร้าง'}</Button>
        </>}
      >
        <Input label="ชื่อรอบการประเมิน" value={c.form.title} onChange={(v) => c.setField('title', v)} error={errors.title} required />
        <Textarea label="รายละเอียด" value={c.form.description} onChange={(v) => c.setField('description', v)} />
        <div className="grid grid-2">
          <Input label="วันเริ่มต้น" type="date" value={c.form.start_date?.slice(0, 10)} onChange={(v) => c.setField('start_date', v)} error={errors.start_date} required />
          <Input label="วันสิ้นสุด" type="date" value={c.form.end_date?.slice(0, 10)} onChange={(v) => c.setField('end_date', v)} error={errors.end_date} required />
        </div>
        <div className="flex center gap-12 mt-8" style={{ padding: '10px 0' }}>
          <Switch checked={!!c.form.is_active} onChange={(v) => c.setField('is_active', v)} />
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>เปิดใช้งานรอบนี้ทันที</div>
            <div className="faint" style={{ fontSize: 12.5 }}>ผู้รับการประเมินจะเริ่มกรอกข้อมูลได้</div>
          </div>
        </div>
        {c.isEdit && (
          <div className="chip chip-info full mt-8" style={{ justifyContent: 'flex-start', padding: '8px 12px' }}>
            <Icon name="info" size={15} /> จัดการหัวข้อ/ตัวชี้วัดได้ที่ปุ่ม "หัวข้อ/ตัวชี้วัด" ในตาราง
          </div>
        )}
      </Modal>
    </div>
  )
}
