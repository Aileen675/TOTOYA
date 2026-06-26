import { useEffect, useState } from 'react'
import { api, errMsg } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import { useNotify } from '../../context/NotifyContext'
import { useConfirm } from '../../context/ConfirmContext'
import Card, { CardBody, CardHeader, StatCard } from '../../components/ui/Card'
import { RingProgress } from '../../components/ui/ProgressBar'
import Table from '../../components/ui/Table'
import Chip from '../../components/ui/Chip'
import Button from '../../components/ui/Button'
import { Loading } from '../../components/ui/Spinner'
import Icon from '../../components/icons/Icon'

const BLANK_PROGRESS = { total: 0, completed: 0, draft: 0, remaining: 0, progress: 0 }

export default function ProgressView() {
  const { user } = useAuth()
  const notify = useNotify()
  const confirm = useConfirm()
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(BLANK_PROGRESS)
  const [selfData, setSelfData] = useState([])
  const [reopening, setReopening] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [pRes, saRes] = await Promise.all([
        api.get(`/self-assessments/progress/${user.id}`),
        api.get(`/self-assessments/${user.id}`)
      ])
      setProgress(pRes.data.data || BLANK_PROGRESS)
      setSelfData(saRes.data.data || [])
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const exportPDF = () => {
    window.open(`/api/reports/pdf/${user.id}`, '_blank')
  }

  const reopen = async () => {
    const ok = await confirm({
      title: 'ขอรับการประเมินใหม่',
      message: 'ต้องการเปลี่ยนแบบประเมินที่ส่งแล้วกลับเป็นฉบับร่างเพื่อแก้ไขใหม่หรือไม่?',
      confirmText: 'ขอประเมินใหม่',
      danger: true
    })
    if (!ok) return
    setReopening(true)
    try {
      await api.post('/self-assessments/reopen', {})
      notify.success('เปิดให้แก้ไขแบบประเมินใหม่แล้ว')
      await load()
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setReopening(false)
    }
  }

  const columns = [
    { key: 'indicator_name', title: 'ตัวชี้วัด', render: (r) => (
      <span style={{ fontWeight: 600 }}>{r.indicator_name}</span>
    ) },
    { key: 'topic_title', title: 'หัวข้อ', render: (r) => <span className="muted">{r.topic_title}</span> },
    { key: 'weight', title: 'น้ำหนัก', align: 'center', render: (r) => r.weight ?? '-' },
    { key: 'self_score', title: 'คะแนนตนเอง', align: 'center', render: (r) => (
      <span style={{ fontWeight: 700 }}>{r.self_score ?? '-'}</span>
    ) },
    { key: 'status', title: 'สถานะ', align: 'center', render: (r) => (
      <Chip color={r.status === 'submitted' ? 'success' : 'warning'} dot>
        {r.status === 'submitted' ? 'ส่งแล้ว' : 'ฉบับร่าง'}
      </Chip>
    ) }
  ]

  if (loading) return <Loading text="กำลังโหลดความคืบหน้า..." />

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">ความคืบหน้า</h1>
          <div className="page-sub">แสดงความคืบหน้าในการดำเนินงานของแต่ละตัวชี้วัด</div>
        </div>
        <div className="flex gap-12 wrap">
          <Button variant="soft" icon="download" onClick={exportPDF}>ดาวน์โหลด PDF</Button>
          <Button variant="danger" icon="undo" loading={reopening} onClick={reopen}>ขอรับการประเมินใหม่</Button>
        </div>
      </div>

      <Card className="mb-24">
        <CardBody>
          <div className="flex center gap-24 wrap">
            <RingProgress value={progress.progress} size={140} />
            <div className="grow">
              <div className="grid grid-4">
                <StatCard icon={<Icon name="list" size={24} />} value={progress.total} label="ตัวชี้วัดทั้งหมด" color="var(--primary)" />
                <StatCard icon={<Icon name="check-circle" size={24} />} value={progress.completed} label="เสร็จสิ้น" color="var(--success)" />
                <StatCard icon={<Icon name="pencil" size={24} />} value={progress.draft} label="ฉบับร่าง" color="var(--warning)" />
                <StatCard icon={<Icon name="clock" size={24} />} value={progress.remaining} label="คงเหลือ" color="var(--secondary)" />
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="รายการตัวชี้วัด" />
        <CardBody>
          <Table
            columns={columns}
            data={selfData}
            empty={<div className="muted text-center" style={{ padding: 16 }}>ไม่พบข้อมูล</div>}
          />
        </CardBody>
      </Card>
    </div>
  )
}
