import { useEffect, useState, useMemo } from 'react'
import { api, errMsg } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import { useNotify } from '../../context/NotifyContext'
import { gradeOf, formatDateTime } from '../../lib/format'
import Card, { CardBody, StatCard } from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import Avatar from '../../components/ui/Avatar'
import EmptyState from '../../components/ui/EmptyState'
import Icon from '../../components/icons/Icon'
import { Loading } from '../../components/ui/Spinner'

const roleLabel = (role) => (role === 'chairman' ? 'ประธานกรรมการ' : 'กรรมการร่วม')

export default function FeedbackView() {
  const { user } = useAuth()
  const notify = useNotify()
  const [feedbacks, setFeedbacks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      setLoading(true)
      try {
        const { data } = await api.get(`/scores/feedback/${user.id}`)
        setFeedbacks(data.data || [])
      } catch (e) {
        notify.error(errMsg(e))
      } finally {
        setLoading(false)
      }
    })()
  }, [user.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const avg = useMemo(() => {
    if (!feedbacks.length) return 0
    const sum = feedbacks.reduce((acc, fb) => acc + Number(fb.total_score || 0), 0)
    return sum / feedbacks.length
  }, [feedbacks])

  if (loading) return <Loading text="กำลังโหลดผลการประเมิน..." />

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">ผลประเมินจากกรรมการ</h1>
          <div className="page-sub">ดูความคิดเห็นของกรรมการที่ประเมินของตนเอง</div>
        </div>
      </div>

      {feedbacks.length === 0 ? (
        <EmptyState
          icon="award"
          title="ยังไม่มีผลการประเมินจากกรรมการ"
          subtitle="รอกรรมการส่งผลการประเมิน"
        />
      ) : (
        <>
          <div className="grid grid-3 mb-24">
            <StatCard
              icon={<Icon name="bar-chart" size={24} />}
              value={avg.toFixed(2)}
              label="คะแนนเฉลี่ยรวมจากทุกกรรมการ"
              color="var(--primary)"
            />
            <StatCard
              icon={<Icon name="gavel" size={24} />}
              value={feedbacks.length}
              label="จำนวนกรรมการที่ประเมินแล้ว"
              color="var(--accent)"
            />
            <StatCard
              icon={<Icon name="award" size={24} />}
              value={gradeOf(avg).label}
              label="ระดับผลการประเมินเฉลี่ย"
              color="var(--success)"
            />
          </div>

          <div className="grid grid-2">
            {feedbacks.map((fb, i) => {
              const grade = gradeOf(fb.total_score)
              return (
                <Card key={fb.id ?? i} hover>
                  <CardBody>
                    <div className="flex center gap-12 mb-16">
                      <Avatar name={fb.committee_name} size={44} />
                      <div className="grow">
                        <div style={{ fontWeight: 700 }}>{fb.committee_name}</div>
                        {fb.committee_position && (
                          <div className="faint" style={{ fontSize: 12.5 }}>{fb.committee_position}</div>
                        )}
                      </div>
                      <Chip color={fb.committee_role === 'chairman' ? 'warning' : 'info'}>
                        {roleLabel(fb.committee_role)}
                      </Chip>
                    </div>

                    <div className="divider" />

                    <div className="flex center gap-12 mt-16 mb-16">
                      <div className="col">
                        <div className="faint" style={{ fontSize: 12.5 }}>คะแนนรวม</div>
                        <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1 }} className="gradient-text">
                          {fb.total_score}
                        </div>
                      </div>
                      <Chip color={grade.color} dot>{grade.label}</Chip>
                    </div>

                    <div style={{ fontWeight: 600, fontSize: 14 }} className="mb-8">ความคิดเห็นรวม</div>
                    <p className="muted" style={{ fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                      {fb.overall_comment || 'ไม่มีความคิดเห็น'}
                    </p>

                    {fb.signature_image && (
                      <div className="mt-16">
                        <div className="faint mb-8" style={{ fontSize: 12.5 }}>ลายเซ็น</div>
                        <img
                          src={fb.signature_image}
                          alt="ลายเซ็น"
                          style={{
                            maxWidth: 200,
                            maxHeight: 80,
                            background: '#fff',
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            padding: 4
                          }}
                        />
                      </div>
                    )}

                    {fb.submitted_at && (
                      <div className="faint flex center gap-8 mt-16" style={{ fontSize: 12.5 }}>
                        <Icon name="clock" size={14} />
                        ส่งเมื่อ {formatDateTime(fb.submitted_at)}
                      </div>
                    )}
                  </CardBody>
                </Card>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
