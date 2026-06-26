import { useEffect, useState, useCallback } from 'react'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import { gradeOf } from '../../lib/format'
import Card, { CardBody, CardHeader } from '../../components/ui/Card'
import Select from '../../components/ui/Select'
import Table from '../../components/ui/Table'
import Chip from '../../components/ui/Chip'
import Icon from '../../components/icons/Icon'
import EmptyState from '../../components/ui/EmptyState'
import { Loading } from '../../components/ui/Spinner'

const gradeVar = (score) => `var(--${gradeOf(score).color})`

// แท่งกราฟแนวนอน วาดเองด้วย div (ไม่ใช้ chart library)
function BarRow({ label, sub, score, max = 4 }) {
  const val = Number(score) || 0
  const pct = Math.max(0, Math.min(100, (val / max) * 100))
  const color = gradeVar(val)
  return (
    <div className="bar-row" style={{ marginBottom: 14 }}>
      <div className="flex" style={{ alignItems: 'baseline', marginBottom: 4, gap: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 13.5, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {label}
          {sub && <span className="faint" style={{ fontWeight: 400, fontSize: 12 }}> · {sub}</span>}
        </span>
      </div>
      <div
        className="flex center"
        style={{ height: 26, background: 'color-mix(in srgb, var(--border) 60%, transparent)', borderRadius: 999, overflow: 'hidden', position: 'relative' }}
      >
        <div
          style={{
            width: `${pct}%`,
            minWidth: pct > 0 ? 28 : 0,
            height: '100%',
            background: `linear-gradient(90deg, color-mix(in srgb, ${color} 75%, transparent), ${color})`,
            borderRadius: 999,
            transition: 'width .5s ease'
          }}
        />
        <span style={{ position: 'absolute', right: 12, fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
          {val.toFixed(2)}
        </span>
      </div>
    </div>
  )
}

function BarChart({ rows, max = 4 }) {
  if (!rows.length) return <div className="muted text-center" style={{ padding: 24 }}>ไม่พบข้อมูล</div>
  return (
    <div>
      {rows.map((r, i) => (
        <BarRow key={i} label={r.label} sub={r.sub} score={r.score} max={max} />
      ))}
    </div>
  )
}

export default function StatisticsView() {
  const notify = useNotify()
  const [periods, setPeriods] = useState([])
  const [periodId, setPeriodId] = useState('')
  const [stats, setStats] = useState({ evaluatee_scores: [], topic_scores: [] })
  const [loading, setLoading] = useState(true)
  const [fetching, setFetching] = useState(false)

  const fetchStats = useCallback(async (id) => {
    if (!id) return
    setFetching(true)
    try {
      const { data } = await api.get(`/reports/statistics/${id}`)
      const d = data.data || {}
      setStats({ evaluatee_scores: d.evaluatee_scores || [], topic_scores: d.topic_scores || [] })
    } catch (e) {
      notify.error(errMsg(e))
      setStats({ evaluatee_scores: [], topic_scores: [] })
    } finally {
      setFetching(false)
    }
  }, [notify])

  useEffect(() => {
    (async () => {
      setLoading(true)
      try {
        const { data } = await api.get('/evaluations')
        const list = data.data || []
        setPeriods(list)
        if (list.length) {
          setPeriodId(list[0].id)
          await fetchStats(list[0].id)
        }
      } catch (e) {
        notify.error(errMsg(e))
      } finally {
        setLoading(false)
      }
    })()
  }, [fetchStats, notify])

  const onChangePeriod = (v) => {
    setPeriodId(v)
    fetchStats(v)
  }

  const evaluatees = stats.evaluatee_scores || []
  const topics = stats.topic_scores || []
  const hasData = evaluatees.length > 0 || topics.length > 0

  const columns = [
    { key: 'idx', title: '#', align: 'center', width: 56, render: (_r, i) => i + 1 },
    { key: 'full_name', title: 'ชื่อ-สกุล', render: (r) => <span style={{ fontWeight: 600 }}>{r.full_name}</span> },
    { key: 'department', title: 'หน่วยงาน', render: (r) => <span className="muted">{r.department || '-'}</span> },
    { key: 'avg_score', title: 'คะแนนเฉลี่ย', align: 'center', render: (r) => <span style={{ fontWeight: 700 }}>{Number(r.avg_score).toFixed(2)}</span> },
    {
      key: 'grade', title: 'ระดับ', align: 'center', render: (r) => (
        <Chip color={gradeOf(r.avg_score).color} dot>{gradeOf(r.avg_score).label}</Chip>
      )
    }
  ]

  const periodOptions = periods.map((p) => ({ value: p.id, label: p.title }))

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">สถิติและกราฟ</h1>
          <div className="page-sub">สรุปสถิติภาพรวมจากข้อมูลการประเมิน เช่น ค่าเฉลี่ยคะแนนรายบุคคลและรายหัวข้อ</div>
        </div>
      </div>

      <Card className="mb-16">
        <CardBody>
          <div style={{ maxWidth: 400 }}>
            <Select
              label="รอบประเมิน"
              value={periodId}
              onChange={onChangePeriod}
              options={periodOptions}
              placeholder={periods.length ? 'เลือกรอบประเมิน' : 'ยังไม่มีรอบการประเมิน'}
            />
          </div>
        </CardBody>
      </Card>

      {loading ? (
        <Card><CardBody><Loading text="กำลังโหลดข้อมูล..." /></CardBody></Card>
      ) : !periodId ? (
        <Card>
          <CardBody>
            <EmptyState icon="calendar" title="ยังไม่มีรอบการประเมิน" subtitle="กรุณาสร้างรอบการประเมินก่อน จึงจะแสดงสถิติได้" />
          </CardBody>
        </Card>
      ) : fetching ? (
        <Card><CardBody><Loading text="กำลังโหลดสถิติ..." /></CardBody></Card>
      ) : !hasData ? (
        <Card>
          <CardBody>
            <EmptyState icon="bar-chart" title="ยังไม่มีข้อมูลสถิติ" subtitle="ยังไม่มีผลการประเมินที่ส่งแล้วในรอบนี้" />
          </CardBody>
        </Card>
      ) : (
        <>
          <div className="grid grid-2 mb-16">
            <Card>
              <CardHeader title={<span className="flex center gap-8"><Icon name="bar-chart" size={18} /> คะแนนเฉลี่ยรายบุคคล</span>} />
              <CardBody>
                <BarChart rows={evaluatees.map((e) => ({ label: e.full_name, sub: e.department || null, score: e.avg_score }))} />
              </CardBody>
            </Card>

            <Card>
              <CardHeader title={<span className="flex center gap-8"><Icon name="pie-chart" size={18} /> คะแนนเฉลี่ยรายหัวข้อ</span>} />
              <CardBody>
                <BarChart rows={topics.map((t) => ({ label: t.topic_title, score: t.avg_score }))} />
              </CardBody>
            </Card>
          </div>

          <Card>
            <CardHeader title={<span className="flex center gap-8"><Icon name="list" size={18} /> ตารางคะแนนรายบุคคล</span>} />
            <CardBody>
              <Table
                columns={columns}
                data={evaluatees}
                rowKey="full_name"
                empty={<EmptyState icon="users" title="ไม่พบข้อมูล" subtitle="ยังไม่มีผลการประเมินในรอบนี้" />}
              />
            </CardBody>
          </Card>
        </>
      )}
    </div>
  )
}
