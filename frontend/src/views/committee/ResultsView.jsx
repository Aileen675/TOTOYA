import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import { useAuth } from '../../context/AuthContext'
import Card, { CardBody } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Avatar from '../../components/ui/Avatar'
import Chip, { StatusChip } from '../../components/ui/Chip'
import EmptyState from '../../components/ui/EmptyState'
import Icon from '../../components/icons/Icon'
import { Loading } from '../../components/ui/Spinner'

export default function ResultsView() {
  const { user } = useAuth()
  const notify = useNotify()
  const nav = useNavigate()
  const [completed, setCompleted] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/assignments/committee/${user.id}?all=true`)
      const rows = res.data.data || []
      setCompleted(rows.filter((a) => a.status === 'completed'))
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Loading text="กำลังโหลดผลการประเมิน..." />

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title gradient-text">ผลการประเมินของฉัน</h1>
          <div className="page-sub">แสดงผลสรุปของรายการที่ประเมินเสร็จแล้ว</div>
        </div>
      </div>

      {completed.length === 0 ? (
        <EmptyState
          icon="clipboard-check"
          title="ยังไม่มีผลที่ส่งแล้ว"
          subtitle="ยังไม่ได้ส่งผลการประเมินใดเลย"
        />
      ) : (
        <div className="grid grid-2">
          {completed.map((a) => (
            <Card key={a.id} hover glass>
              <CardBody>
                <div className="flex center gap-12 mb-16">
                  <Avatar name={a.evaluatee_name} size={48} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>{a.evaluatee_name}</div>
                    <div className="faint" style={{ fontSize: 12.5 }}>
                      {[a.department, a.position].filter(Boolean).join(' | ')}
                    </div>
                  </div>
                </div>

                <div className="flex center gap-8 muted mb-12" style={{ fontSize: 13.5 }}>
                  <Icon name="clipboard" size={15} />
                  <span>{a.period_title}</span>
                </div>

                <div className="flex wrap gap-8 mb-16">
                  <Chip color={a.committee_role === 'chairman' ? 'warning' : 'info'}>
                    {a.committee_role === 'chairman' ? 'ประธาน' : 'กรรมการ'}
                  </Chip>
                  <StatusChip status="completed" />
                </div>

                <Button
                  block
                  variant="primary"
                  icon="eye"
                  onClick={() => nav(`/committee/score/${a.id}`)}
                >
                  ดูรายละเอียด
                </Button>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
