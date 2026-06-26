import { useEffect, useState, useCallback } from 'react'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import { gradeOf } from '../../lib/format'
import Card, { CardBody, CardHeader, StatCard } from '../../components/ui/Card'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import Table from '../../components/ui/Table'
import Modal from '../../components/ui/Modal'
import Chip from '../../components/ui/Chip'
import Icon from '../../components/icons/Icon'
import { Loading } from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'

const n2 = (v) => (v == null ? '-' : Number(v).toFixed(2))

export default function ReportView() {
  const notify = useNotify()
  const [periods, setPeriods] = useState([])
  const [periodId, setPeriodId] = useState('')
  const [summary, setSummary] = useState(null)
  const [evaluatees, setEvaluatees] = useState([])
  const [loading, setLoading] = useState(false)

  // modal รายงานรายบุคคล
  const [open, setOpen] = useState(false)
  const [report, setReport] = useState(null)
  const [reportLoading, setReportLoading] = useState(false)

  // โหลดรายชื่อรอบ (ครั้งเดียว)
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/evaluations')
        setPeriods(data.data)
        const active = data.data.find((p) => p.is_active) || data.data[0]
        if (active) setPeriodId(String(active.id))
      } catch (e) { notify.error(errMsg(e)) }
    })()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const loadReport = useCallback(async (pid) => {
    if (!pid) return
    setLoading(true)
    try {
      const [sumRes, evRes] = await Promise.all([
        api.get(`/reports/summary/${pid}`),
        api.get('/users?role=evaluatee')
      ])
      setSummary(sumRes.data.data)
      setEvaluatees(evRes.data.data)
    } catch (e) { notify.error(errMsg(e)) } finally { setLoading(false) }
  }, [notify])

  useEffect(() => { if (periodId) loadReport(periodId) }, [periodId, loadReport])

  const viewReport = async (evaluatee) => {
    setOpen(true)
    setReport(null)
    setReportLoading(true)
    try {
      const { data } = await api.get(`/reports/individual/${evaluatee.id}`)
      setReport(data.data)
    } catch (e) { notify.error(errMsg(e)) } finally { setReportLoading(false) }
  }

  const downloadPdf = (id) => window.open(`/api/reports/pdf/${id}`, '_blank')
  const exportCsv = () => {
    if (!periodId) return
    window.open(`/api/reports/csv/${periodId}`, '_blank')
    notify.success('กำลังส่งออกไฟล์ CSV')
  }

  const columns = [
    { key: 'full_name', title: 'ชื่อ-สกุล', render: (r) => <span style={{ fontWeight: 600 }}>{r.full_name}</span> },
    { key: 'department', title: 'หน่วยงาน', render: (r) => <span className="muted">{r.department || '-'}</span> },
    { key: 'position', title: 'ตำแหน่ง', render: (r) => <span className="muted">{r.position || '-'}</span> },
    { key: 'actions', title: 'รายงาน', align: 'right', render: (r) => (
      <div className="flex gap-8" style={{ justifyContent: 'flex-end' }}>
        <Button size="sm" variant="soft" icon="eye" onClick={() => viewReport(r)}>ดูรายงาน</Button>
        <Button size="sm" variant="ghost" icon="download" onClick={() => downloadPdf(r.id)} title="ดาวน์โหลด PDF">PDF</Button>
      </div>
    ) }
  ]

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">รายงานผลการประเมิน</h1>
          <div className="page-sub">ดูรายงานรายบุคคล สรุปภาพรวม และส่งออกไฟล์</div>
        </div>
        <Button icon="file-text" variant="secondary" onClick={exportCsv} disabled={!periodId}>ส่งออก CSV</Button>
      </div>

      <Card className="mb-16">
        <CardBody>
          <Select label="เลือกรอบการประเมิน" value={periodId} onChange={setPeriodId}
            options={periods.map((p) => ({ value: String(p.id), label: p.title }))} placeholder="— เลือกรอบ —" />
        </CardBody>
      </Card>

      {loading ? <Loading /> : !summary ? (
        <Card><CardBody><EmptyState icon="file-text" title="เลือกรอบการประเมินเพื่อดูรายงาน" /></CardBody></Card>
      ) : (
        <>
          <div className="grid grid-4 mb-24">
            <StatCard icon={<Icon name="users" size={24} />} value={summary.total_evaluatees} label="ผู้รับการประเมิน" color="var(--primary)" />
            <StatCard icon={<Icon name="star" size={24} />} value={n2(summary.score_summary?.avg_score)} label="คะแนนเฉลี่ย" color="var(--success)" />
            <StatCard icon={<Icon name="award" size={24} />} value={n2(summary.score_summary?.max_score)} label="คะแนนสูงสุด" color="var(--accent)" />
            <StatCard icon={<Icon name="target" size={24} />} value={n2(summary.score_summary?.min_score)} label="คะแนนต่ำสุด" color="var(--secondary)" />
          </div>

          <Card>
            <CardHeader title="รายชื่อผู้รับการประเมิน" />
            <CardBody>
              <Table columns={columns} data={evaluatees} empty={<EmptyState title="ยังไม่มีผู้รับการประเมิน" />} />
            </CardBody>
          </Card>
        </>
      )}

      {/* Modal รายงานรายบุคคล */}
      <Modal open={open} title="รายงานผลการประเมินรายบุคคล" onClose={() => setOpen(false)} size="lg"
        footer={<>
          {report?.user && <Button variant="secondary" icon="download" onClick={() => downloadPdf(report.user.id)}>ดาวน์โหลด PDF</Button>}
          <Button variant="ghost" onClick={() => setOpen(false)}>ปิด</Button>
        </>}>
        {reportLoading ? <Loading /> : !report ? <EmptyState title="ไม่พบข้อมูล" /> : (
          <div>
            <div className="flex between center wrap gap-12 mb-16">
              <div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{report.user.full_name}</div>
                <div className="muted" style={{ fontSize: 13 }}>{report.user.position || '-'} · {report.user.department || '-'}</div>
              </div>
              <div className="text-right">
                <div className="faint" style={{ fontSize: 12.5 }}>คะแนนเฉลี่ยรวม</div>
                <div className="flex center gap-8">
                  <span style={{ fontSize: 24, fontWeight: 800 }} className="gradient-text">{n2(report.summary.average_score)}</span>
                  <Chip color={gradeOf(report.summary.average_score).color} dot>{gradeOf(report.summary.average_score).label}</Chip>
                </div>
              </div>
            </div>
            <div className="divider" />
            <div style={{ fontWeight: 700, marginBottom: 10 }}>ผลการประเมินรายกรรมการ ({report.summary.total_committees} ท่าน)</div>
            {report.results.length === 0 ? (
              <div className="muted text-center" style={{ padding: 16 }}>ยังไม่มีกรรมการส่งผลการประเมิน</div>
            ) : (
              <div className="col gap-8">
                {report.results.map((r, i) => (
                  <div key={i} className="flex between center wrap gap-8" style={{ padding: '11px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{r.committee_name} <Chip color={r.committee_role === 'chairman' ? 'accent' : 'grey'}>{r.committee_role === 'chairman' ? 'ประธาน' : 'กรรมการร่วม'}</Chip></div>
                      {r.overall_comment && <div className="faint" style={{ fontSize: 12.5, marginTop: 3 }}>{r.overall_comment}</div>}
                    </div>
                    <div className="flex center gap-8">
                      <span style={{ fontWeight: 800, fontSize: 18 }}>{n2(r.total_score)}</span>
                      <Chip color={gradeOf(r.total_score).color} dot>{gradeOf(r.total_score).label}</Chip>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
