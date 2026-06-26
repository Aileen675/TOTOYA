import { useEffect, useMemo, useState } from 'react'
import { api, errMsg } from '../../lib/api'
import { useNotify } from '../../context/NotifyContext'
import { actionLabel, actionColor, formatDateTime, timeAgo } from '../../lib/format'
import Card, { CardBody, StatCard } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Table from '../../components/ui/Table'
import Chip from '../../components/ui/Chip'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import { Loading } from '../../components/ui/Spinner'
import Icon from '../../components/icons/Icon'

const PAGE_SIZE = 15

const ACTION_OPTIONS = [
  { value: '', label: 'ทั้งหมด' },
  { value: 'LOGIN', label: 'เข้าสู่ระบบ' },
  { value: 'CREATE', label: 'สร้าง' },
  { value: 'UPDATE', label: 'แก้ไข' },
  { value: 'DELETE', label: 'ลบ' },
  { value: 'SUBMIT', label: 'ส่งผล' },
  { value: 'EXPORT', label: 'ส่งออก' },
  { value: 'RESTORE', label: 'กู้คืน' }
]

export default function ActivityLogView() {
  const notify = useNotify()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [action, setAction] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const load = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ limit: '200' })
      if (action) params.set('action', action)
      const { data } = await api.get(`/activity-logs?${params.toString()}`)
      setLogs(data.data || [])
    } catch (e) {
      notify.error(errMsg(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [action]) // eslint-disable-line react-hooks/exhaustive-deps

  // กรอง detail / user_name ฝั่ง client
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return logs
    return logs.filter((l) =>
      (l.detail || '').toLowerCase().includes(q) ||
      (l.user_name || '').toLowerCase().includes(q) ||
      (l.username || '').toLowerCase().includes(q)
    )
  }, [logs, search])

  useEffect(() => { setPage(1) }, [search, action])

  const paged = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page]
  )

  const columns = [
    {
      key: 'created_at',
      title: 'เวลา',
      render: (r) => (
        <div style={{ minWidth: 0 }}>
          <div className="nowrap" style={{ fontWeight: 600, fontSize: 13 }}>{formatDateTime(r.created_at)}</div>
          <div className="faint" style={{ fontSize: 12 }}>{timeAgo(r.created_at)}</div>
        </div>
      )
    },
    {
      key: 'user_name',
      title: 'ผู้ใช้',
      render: (r) => (
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600 }}>{r.user_name || '-'}</div>
          {r.username && <div className="faint" style={{ fontSize: 12 }}>{r.username}</div>}
        </div>
      )
    },
    {
      key: 'action',
      title: 'การกระทำ',
      align: 'center',
      render: (r) => <Chip color={actionColor(r.action)} dot>{actionLabel(r.action)}</Chip>
    },
    {
      key: 'entity',
      title: 'ส่วนที่เกี่ยวข้อง',
      render: (r) => (
        <span className="muted">
          {r.entity || '-'}{r.entity_id ? ` #${r.entity_id}` : ''}
        </span>
      )
    },
    {
      key: 'detail',
      title: 'รายละเอียด',
      render: (r) => <span style={{ wordBreak: 'break-word' }}>{r.detail || '-'}</span>
    },
    {
      key: 'ip',
      title: 'IP',
      render: (r) => <span className="faint nowrap" style={{ fontSize: 12.5 }}>{r.ip || '-'}</span>
    }
  ]

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">ประวัติการใช้งาน</h1>
          <div className="page-sub">บันทึกการเข้าใช้งานและการเปลี่ยนแปลงข้อมูลในระบบ</div>
        </div>
        <Button variant="soft" icon="refresh" loading={loading} onClick={load}>รีเฟรช</Button>
      </div>

      <div className="grid grid-4 mb-24">
        <StatCard
          icon={<Icon name="history" size={24} />}
          value={filtered.length}
          label="รายการที่แสดง"
          color="var(--primary)"
        />
      </div>

      <Card>
        <CardBody>
          <div className="flex wrap gap-12 mb-16">
            <div style={{ width: 220 }}>
              <Select value={action} onChange={setAction} options={ACTION_OPTIONS} placeholder="กรองตามการกระทำ" />
            </div>
            <div className="grow" style={{ minWidth: 220 }}>
              <Input icon="search" placeholder="ค้นหารายละเอียด / ผู้ใช้..." value={search} onChange={setSearch} />
            </div>
          </div>

          {loading ? (
            <Loading text="กำลังโหลดประวัติการใช้งาน..." />
          ) : filtered.length === 0 ? (
            <EmptyState icon="history" title="ไม่พบประวัติการใช้งาน" subtitle="ลองปรับตัวกรองหรือคำค้นหาดูนะ" />
          ) : (
            <>
              <Table columns={columns} data={paged} />
              <div className="flex center mt-16" style={{ justifyContent: 'center' }}>
                <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
              </div>
            </>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
