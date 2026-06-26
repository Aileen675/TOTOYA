import { useEffect, useState } from 'react'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import Card, { CardHeader, CardBody } from '../../components/ui/Card'
import Select from '../../components/ui/Select'
import Table from '../../components/ui/Table'
import Chip from '../../components/ui/Chip'
import ProgressBar from '../../components/ui/ProgressBar'
import EmptyState from '../../components/ui/EmptyState'
import { Loading } from '../../components/ui/Spinner'
import Icon from '../../components/icons/Icon'

const pct = (done, total) => (total ? (done / total) * 100 : 0)

export default function TrackingView() {
  const notify = useNotify()
  const [periods, setPeriods] = useState([])
  const [periodId, setPeriodId] = useState('')
  const [tracking, setTracking] = useState({})
  const [loadingPeriods, setLoadingPeriods] = useState(true)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    (async () => {
      setLoadingPeriods(true)
      try {
        const { data } = await api.get('/evaluations')
        const list = data.data || []
        setPeriods(list)
        if (list.length) {
          setPeriodId(String(list[0].id))
          await fetchTracking(list[0].id)
        }
      } catch (e) {
        notify.error(errMsg(e))
      } finally {
        setLoadingPeriods(false)
      }
    })()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchTracking = async (id) => {
    if (!id) return
    setLoading(true)
    try {
      const { data } = await api.get(`/reports/tracking/${id}`)
      setTracking(data.data || {})
    } catch (e) {
      notify.error(errMsg(e))
      setTracking({})
    } finally {
      setLoading(false)
    }
  }

  const onPeriodChange = (v) => {
    setPeriodId(v)
    fetchTracking(v)
  }

  const committee = tracking.committee_tracking || []
  const evaluatee = tracking.evaluatee_tracking || []

  const committeeCols = [
    { key: 'committee_name', title: 'กรรมการ', render: (r) => <span style={{ fontWeight: 600 }}>{r.committee_name}</span> },
    {
      key: 'committee_role', title: 'บทบาท', align: 'center', render: (r) => (
        <Chip color={r.committee_role === 'chairman' ? 'warning' : 'info'} dot>
          {r.committee_role === 'chairman' ? 'ประธาน' : 'สมาชิก'}
        </Chip>
      )
    },
    {
      key: 'progress', title: 'ความคืบหน้า', render: (r) => (
        <ProgressBar value={pct(r.completed, r.total)} showLabel />
      )
    },
    {
      key: 'count', title: 'เสร็จ/ทั้งหมด', align: 'right', render: (r) => (
        <span className="muted nowrap">{r.completed}/{r.total} คน</span>
      )
    }
  ]

  const evaluateeCols = [
    { key: 'evaluatee_name', title: 'ผู้รับการประเมิน', render: (r) => <span style={{ fontWeight: 600 }}>{r.evaluatee_name}</span> },
    {
      key: 'progress', title: 'ความคืบหน้า', render: (r) => (
        <ProgressBar value={pct(r.self_submitted, r.total_indicators)} showLabel />
      )
    },
    {
      key: 'count', title: 'ตัวชี้วัด', align: 'right', render: (r) => (
        <span className="muted nowrap">{r.self_submitted}/{r.total_indicators} ตัวชี้วัด (ส่งแล้ว)</span>
      )
    }
  ]

  const periodOptions = periods.map((p) => ({ value: String(p.id), label: p.title }))

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">ติดตามสถานะการประเมิน</h1>
          <div className="page-sub">ติดตามความคืบหน้าของกรรมการ และผู้รับการประเมิน</div>
        </div>
      </div>

      <div className="mb-16" style={{ maxWidth: 400 }}>
        <Select
          label="เลือกรอบประเมิน"
          value={periodId}
          onChange={onPeriodChange}
          options={periodOptions}
          placeholder="เลือกรอบประเมิน"
        />
      </div>

      {loadingPeriods ? (
        <Loading text="กำลังโหลดรอบประเมิน..." />
      ) : !periods.length ? (
        <EmptyState icon="calendar" title="ยังไม่มีรอบการประเมิน" subtitle="กรุณาสร้างรอบการประเมินก่อน" />
      ) : loading ? (
        <Loading text="กำลังโหลดข้อมูลติดตาม..." />
      ) : (
        <div className="grid grid-2">
          <Card>
            <CardHeader title={<span className="flex center gap-8"><Icon name="gavel" size={18} /> ความคืบหน้าของกรรมการ</span>} />
            <CardBody>
              <Table
                columns={committeeCols}
                data={committee}
                rowKey="committee_name"
                empty={<EmptyState icon="gavel" title="ไม่พบข้อมูลกรรมการ" subtitle="ยังไม่มีการมอบหมายกรรมการในรอบนี้" />}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title={<span className="flex center gap-8"><Icon name="users" size={18} /> ความคืบหน้าผู้รับการประเมิน</span>} />
            <CardBody>
              <Table
                columns={evaluateeCols}
                data={evaluatee}
                rowKey="evaluatee_name"
                empty={<EmptyState icon="users" title="ไม่พบข้อมูลผู้รับการประเมิน" subtitle="ยังไม่มีผู้รับการประเมินในรอบนี้" />}
              />
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  )
}
