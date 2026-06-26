import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import Card, { CardBody, CardHeader, StatCard } from '../components/ui/Card'
import { Loading } from '../components/ui/Spinner'
import ProgressBar from '../components/ui/ProgressBar'
import Button from '../components/ui/Button'
import Icon from '../components/icons/Icon'
import { roleLabel } from '../lib/format'

export default function DashboardView() {
  const { user } = useAuth()
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">สวัสดี, {user?.full_name} 👋</h1>
          <div className="page-sub">ยินดีต้อนรับสู่ระบบประเมินบุคลากร · {roleLabel(user?.role)}</div>
        </div>
      </div>
      {user?.role === 'hr' && <HrDashboard />}
      {user?.role === 'evaluatee' && <EvaluateeDashboard userId={user.id} />}
      {user?.role === 'committee' && <CommitteeDashboard userId={user.id} />}
    </div>
  )
}

function QuickLink({ icon, label, to, color }) {
  const nav = useNavigate()
  return (
    <Card hover onClick={() => nav(to)}>
      <CardBody className="flex center gap-12">
        <div className="stat-icon" style={{ width: 42, height: 42, background: `color-mix(in srgb, ${color} 18%, transparent)`, color }}>
          <Icon name={icon} size={20} />
        </div>
        <span style={{ fontWeight: 600 }}>{label}</span>
        <Icon name="chevron-right" size={18} className="muted" style={{ marginLeft: 'auto' }} />
      </CardBody>
    </Card>
  )
}

function HrDashboard() {
  const [stats, setStats] = useState(null)
  useEffect(() => {
    (async () => {
      try {
        const [ev, com, evl, asg] = await Promise.all([
          api.get('/evaluations'), api.get('/users?role=committee'),
          api.get('/users?role=evaluatee'), api.get('/assignments')
        ])
        setStats({
          periods: ev.data.data.length,
          active: ev.data.data.filter((p) => p.is_active).length,
          committees: com.data.data.length,
          evaluatees: evl.data.data.length,
          assignments: asg.data.data.length
        })
      } catch { setStats({ periods: 0, active: 0, committees: 0, evaluatees: 0, assignments: 0 }) }
    })()
  }, [])
  if (!stats) return <Loading />
  return (
    <>
      <div className="grid grid-4 mb-24">
        <StatCard icon={<Icon name="calendar" size={24} />} value={stats.periods} label="รอบการประเมินทั้งหมด" color="var(--primary)" />
        <StatCard icon={<Icon name="check-circle" size={24} />} value={stats.active} label="รอบที่เปิดอยู่" color="var(--success)" />
        <StatCard icon={<Icon name="gavel" size={24} />} value={stats.committees} label="กรรมการ" color="var(--accent)" />
        <StatCard icon={<Icon name="users" size={24} />} value={stats.evaluatees} label="ผู้รับการประเมิน" color="var(--secondary)" />
      </div>
      <h3 className="mb-16">เมนูด่วน</h3>
      <div className="grid grid-3">
        <QuickLink icon="calendar" label="จัดการรอบการประเมิน" to="/hr/evaluations" color="var(--primary)" />
        <QuickLink icon="user-plus" label="มอบหมายกรรมการ" to="/hr/assignments" color="var(--accent)" />
        <QuickLink icon="clipboard-check" label="ติดตามสถานะ" to="/hr/tracking" color="var(--warning)" />
        <QuickLink icon="file-text" label="รายงานผล" to="/hr/reports" color="var(--info)" />
        <QuickLink icon="bar-chart" label="สถิติและกราฟ" to="/hr/statistics" color="var(--secondary)" />
        <QuickLink icon="database" label="สำรอง / กู้คืนข้อมูล" to="/hr/backup" color="var(--success)" />
      </div>
    </>
  )
}

function EvaluateeDashboard({ userId }) {
  const [p, setP] = useState(null)
  useEffect(() => {
    (async () => {
      try { const { data } = await api.get(`/self-assessments/progress/${userId}`); setP(data.data) }
      catch { setP({ total: 0, completed: 0, draft: 0, remaining: 0, progress: 0 }) }
    })()
  }, [userId])
  if (!p) return <Loading />
  return (
    <>
      <Card className="mb-24">
        <CardBody>
          <div className="flex between center mb-16">
            <h3>ความคืบหน้าการประเมินตนเอง</h3>
            <span style={{ fontSize: 24, fontWeight: 800 }} className="gradient-text">{p.progress}%</span>
          </div>
          <ProgressBar value={p.progress} large />
        </CardBody>
      </Card>
      <div className="grid grid-4 mb-24">
        <StatCard icon={<Icon name="list" size={24} />} value={p.total} label="ตัวชี้วัดทั้งหมด" color="var(--primary)" />
        <StatCard icon={<Icon name="check-circle" size={24} />} value={p.completed} label="ส่งแล้ว" color="var(--success)" />
        <StatCard icon={<Icon name="pencil" size={24} />} value={p.draft} label="ฉบับร่าง" color="var(--warning)" />
        <StatCard icon={<Icon name="clock" size={24} />} value={p.remaining} label="คงเหลือ" color="var(--secondary)" />
      </div>
      <h3 className="mb-16">เมนูด่วน</h3>
      <div className="grid grid-3">
        <QuickLink icon="clipboard" label="กรอกแบบประเมินตนเอง" to="/evaluatee/assessment" color="var(--primary)" />
        <QuickLink icon="target" label="ดูความคืบหน้า" to="/evaluatee/progress" color="var(--warning)" />
        <QuickLink icon="award" label="ผลจากกรรมการ" to="/evaluatee/feedback" color="var(--accent)" />
      </div>
    </>
  )
}

function CommitteeDashboard({ userId }) {
  const [list, setList] = useState(null)
  useEffect(() => {
    (async () => {
      try { const { data } = await api.get(`/assignments/committee/${userId}?all=true`); setList(data.data) }
      catch { setList([]) }
    })()
  }, [userId])
  if (!list) return <Loading />
  const total = list.length
  const done = list.filter((a) => a.status === 'completed').length
  const inprog = list.filter((a) => a.status === 'in_progress').length
  const pending = list.filter((a) => a.status === 'pending').length
  return (
    <>
      <div className="grid grid-4 mb-24">
        <StatCard icon={<Icon name="users" size={24} />} value={total} label="ผู้ที่ต้องประเมิน" color="var(--primary)" />
        <StatCard icon={<Icon name="check-circle" size={24} />} value={done} label="ประเมินเสร็จแล้ว" color="var(--success)" />
        <StatCard icon={<Icon name="pencil" size={24} />} value={inprog} label="กำลังประเมิน" color="var(--warning)" />
        <StatCard icon={<Icon name="clock" size={24} />} value={pending} label="รอดำเนินการ" color="var(--secondary)" />
      </div>
      <Card>
        <CardHeader title="รายการที่ต้องประเมิน" >
          <Button size="sm" variant="soft" iconRight="arrow-right" onClick={() => location.assign('/committee/evaluations')}>ดูทั้งหมด</Button>
        </CardHeader>
        <CardBody>
          {total === 0 ? <div className="muted text-center" style={{ padding: 20 }}>ยังไม่มีงานที่ได้รับมอบหมาย</div> : (
            <div className="col gap-8">
              {list.slice(0, 5).map((a) => (
                <div key={a.id} className="flex between center" style={{ padding: '8px 4px' }}>
                  <span style={{ fontWeight: 600 }}>{a.evaluatee_name}</span>
                  <span className="muted" style={{ fontSize: 13 }}>{a.period_title}</span>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </>
  )
}
