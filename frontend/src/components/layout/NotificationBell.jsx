import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../lib/api'
import Icon from '../icons/Icon'
import { timeAgo } from '../../lib/format'

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)
  const ref = useRef(null)
  const nav = useNavigate()

  const fetchNoti = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications')
      setItems(data.data.items || [])
      setUnread(data.data.unread || 0)
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    fetchNoti()
    const t = setInterval(fetchNoti, 30000)
    return () => clearInterval(t)
  }, [fetchNoti])

  useEffect(() => {
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const openItem = async (n) => {
    if (!n.is_read) { try { await api.patch(`/notifications/${n.id}/read`) } catch { /* ignore */ } ; fetchNoti() }
    setOpen(false)
    if (n.link) nav(n.link)
  }
  const markAll = async () => { try { await api.patch('/notifications/read-all') } catch { /* ignore */ } ; fetchNoti() }

  return (
    <div className="dropdown" ref={ref}>
      <button className="icon-btn" onClick={() => { setOpen((o) => !o); if (!open) fetchNoti() }} title="การแจ้งเตือน">
        <Icon name="bell" size={19} />
        {unread > 0 && <span className="badge">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="dropdown-panel">
          <div className="dropdown-head">
            <span>การแจ้งเตือน</span>
            {unread > 0 && <span className="link" style={{ fontSize: 12.5 }} onClick={markAll}>อ่านทั้งหมด</span>}
          </div>
          <div style={{ maxHeight: 360, overflowY: 'auto' }}>
            {items.length === 0
              ? <div className="empty-state" style={{ padding: 28 }}><Icon name="bell" size={32} strokeWidth={1.5} /><div className="mt-8">ไม่มีการแจ้งเตือน</div></div>
              : items.map((n) => (
                <div key={n.id} className={`noti-item ${n.is_read ? '' : 'unread'}`} onClick={() => openItem(n)}>
                  {!n.is_read && <span className="noti-dot" />}
                  <div style={{ minWidth: 0 }}>
                    <div className="noti-title">{n.title}</div>
                    {n.message && <div className="noti-msg">{n.message}</div>}
                    <div className="noti-time">{timeAgo(n.created_at)}</div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
