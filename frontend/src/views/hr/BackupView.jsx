import { useEffect, useState } from 'react'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import { useConfirm } from '../../context/ConfirmContext'
import { formatDateTime } from '../../lib/format'
import Card, { CardBody, CardHeader } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Table from '../../components/ui/Table'
import EmptyState from '../../components/ui/EmptyState'
import Icon from '../../components/icons/Icon'

export default function BackupView() {
  const notify = useNotify()
  const confirm = useConfirm()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [backingUp, setBackingUp] = useState(false)
  const [restoringId, setRestoringId] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/reports/backup/list')
      setList(data.data || [])
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const onBackup = async () => {
    setBackingUp(true)
    try {
      await api.post('/reports/backup')
      notify.success('สำรองข้อมูลเรียบร้อยแล้ว')
      load()
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setBackingUp(false)
    }
  }

  const onRestore = async (row) => {
    const ok = await confirm({
      title: 'กู้คืนข้อมูล',
      message: `ต้องการกู้คืนจากไฟล์ "${row.backup_name}" หรือไม่? ข้อมูลปัจจุบันทั้งหมดจะถูกแทนที่ด้วยข้อมูลจากไฟล์สำรองนี้ และไม่สามารถย้อนกลับได้`,
      confirmText: 'กู้คืนข้อมูล',
      danger: true
    })
    if (!ok) return
    setRestoringId(row.id)
    try {
      await api.post('/reports/restore', { backup_id: row.id })
      notify.success('กู้คืนข้อมูลเรียบร้อยแล้ว')
      load()
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setRestoringId(null)
    }
  }

  const columns = [
    {
      key: 'backup_name',
      title: 'ชื่อไฟล์สำรอง',
      render: (r) => (
        <div className="flex center gap-12">
          <div className="stat-icon" style={{ width: 38, height: 38, background: 'color-mix(in srgb, var(--success) 18%, transparent)', color: 'var(--success)' }}>
            <Icon name="database" size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 600 }}>{r.backup_name}</div>
            {r.created_by && <div className="faint" style={{ fontSize: 12.5 }}>โดย {r.created_by}</div>}
          </div>
        </div>
      )
    },
    { key: 'created_at', title: 'วันที่สำรอง', render: (r) => <span className="muted">{formatDateTime(r.created_at)}</span> },
    {
      key: 'actions',
      title: 'จัดการ',
      align: 'right',
      render: (r) => (
        <Button
          size="sm"
          variant="warning"
          icon="undo"
          loading={restoringId === r.id}
          disabled={restoringId !== null && restoringId !== r.id}
          onClick={() => onRestore(r)}
        >
          กู้คืน
        </Button>
      )
    }
  ]

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">สำรอง / กู้คืนข้อมูล</h1>
          <div className="page-sub">สร้างไฟล์สำรองข้อมูลของระบบ และกู้คืนเมื่อจำเป็น</div>
        </div>
        <Button icon="database" loading={backingUp} onClick={onBackup}>สำรองข้อมูลตอนนี้</Button>
      </div>

      <Card className="mb-24">
        <CardBody>
          <div className="flex center gap-16 wrap">
            <div className="stat-icon" style={{ width: 56, height: 56, flexShrink: 0, background: 'linear-gradient(135deg, var(--success), color-mix(in srgb, var(--success) 70%, #000))' }}>
              <Icon name="database" size={28} />
            </div>
            <div className="grow">
              <div style={{ fontWeight: 700, fontSize: 15.5 }}>เกี่ยวกับการสำรองและกู้คืนข้อมูล</div>
              <div className="muted mt-8" style={{ fontSize: 13.5, lineHeight: 1.6 }}>
                การสำรองข้อมูลจะบันทึกข้อมูลทั้งระบบ ณ ขณะนั้นเป็นไฟล์สำรอง คุณสามารถสำรองข้อมูลได้บ่อยตามต้องการเพื่อความปลอดภัย
                เมื่อต้องการ <strong>กู้คืน</strong> ระบบจะนำข้อมูลจากไฟล์สำรองที่เลือกมาแทนที่ข้อมูลปัจจุบัน
                <span style={{ color: 'var(--error)' }}> ข้อมูลปัจจุบันทั้งหมดจะถูกเขียนทับและไม่สามารถย้อนกลับได้</span> โปรดตรวจสอบให้แน่ใจก่อนกู้คืนทุกครั้ง
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="ไฟล์สำรองข้อมูล">
          <Button size="sm" variant="soft" icon="refresh" onClick={load} loading={loading}>รีเฟรช</Button>
        </CardHeader>
        <CardBody>
          {!loading && list.length === 0 ? (
            <EmptyState icon="database" title="ยังไม่มีไฟล์สำรอง" subtitle="กดปุ่ม “สำรองข้อมูลตอนนี้” เพื่อสร้างไฟล์สำรองข้อมูลแรกของคุณ">
              <Button icon="database" loading={backingUp} onClick={onBackup}>สำรองข้อมูลตอนนี้</Button>
            </EmptyState>
          ) : (
            <Table columns={columns} data={list} loading={loading} />
          )}
        </CardBody>
      </Card>
    </div>
  )
}
