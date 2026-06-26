import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import { useAuth } from '../../context/AuthContext'
import Card, { CardBody } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Switch from '../../components/ui/Switch'
import Avatar from '../../components/ui/Avatar'
import Chip, { StatusChip } from '../../components/ui/Chip'
import EmptyState from '../../components/ui/EmptyState'
import { Loading } from '../../components/ui/Spinner'
import Icon from '../../components/icons/Icon'

export default function AssignedListView() {
  const { user } = useAuth()
  const notify = useNotify()
  const nav = useNavigate()
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAll, setShowAll] = useState(false)

  const load = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      const url = `/assignments/committee/${user.id}${showAll ? '?all=true' : ''}`
      const { data } = await api.get(url)
      setAssignments(data.data || [])
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setLoading(false)
    }
  }, [user?.id, showAll, notify])

  useEffect(() => { load() }, [load])

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">รายการที่ต้องประเมิน</h1>
          <div className="page-sub">แสดงข้อมูลของผู้รับการประเมินที่ท่านได้รับมอบหมาย</div>
        </div>
        <div className="flex center gap-12">
          <span className="muted" style={{ fontSize: 13.5 }}>
            {showAll ? 'ทั้งหมด' : 'เฉพาะรอบที่เปิด'}
          </span>
          <Switch checked={showAll} onChange={setShowAll} label="แสดงทุกรอบ" />
        </div>
      </div>

      {loading ? (
        <Loading text="กำลังโหลดรายการ..." />
      ) : assignments.length === 0 ? (
        <EmptyState
          icon="clipboard-check"
          title="ยังไม่มีรายการประเมิน"
          subtitle="รอฝ่ายบุคลากรมอบหมายรายการให้ท่าน"
        />
      ) : (
        <div className="grid grid-auto">
          {assignments.map((a) => {
            const done = a.status === 'completed'
            return (
              <Card key={a.id} hover glass>
                <CardBody>
                  <div className="flex center gap-12 mb-16">
                    <Avatar name={a.evaluatee_name} size={48} />
                    <div className="grow">
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{a.evaluatee_name}</div>
                      <div className="faint" style={{ fontSize: 12.5 }}>
                        {(a.department || '-')} | {(a.position || '-')}
                      </div>
                    </div>
                  </div>

                  <div className="flex center gap-8 muted mb-8" style={{ fontSize: 13.5 }}>
                    <Icon name="clipboard" size={15} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {a.period_title}
                    </span>
                  </div>

                  <div className="flex center wrap gap-8 mb-16">
                    <Chip color={a.committee_role === 'chairman' ? 'warning' : 'info'} dot>
                      {a.committee_role === 'chairman' ? 'ประธาน' : 'กรรมการ'}
                    </Chip>
                    <StatusChip status={a.status} />
                  </div>

                  <Button
                    block
                    variant={done ? 'success' : 'primary'}
                    icon={done ? 'eye' : 'pencil'}
                    onClick={() => nav(`/committee/score/${a.id}`)}
                  >
                    {done ? 'ดูผลการประเมิน' : 'เริ่มประเมิน'}
                  </Button>
                </CardBody>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
