import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../icons/Icon'
import Avatar from '../ui/Avatar'
import NotificationBell from './NotificationBell'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { useConfirm } from '../../context/ConfirmContext'
import { roleLabel } from '../../lib/format'

export default function Topbar({ onToggleSidebar }) {
  const { user, logout } = useAuth()
  const { dark, toggle } = useTheme()
  const confirm = useConfirm()
  const nav = useNavigate()
  const [menu, setMenu] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setMenu(false) }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const doLogout = async () => {
    setMenu(false)
    if (await confirm({ title: 'ออกจากระบบ', message: 'ต้องการออกจากระบบหรือไม่?', confirmText: 'ออกจากระบบ', danger: true })) {
      await logout()
      nav('/login')
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn hamburger" onClick={onToggleSidebar} title="เมนู"><Icon name="menu" size={20} /></button>
      </div>
      <div className="flex center gap-12">
        <button className="icon-btn" onClick={toggle} title={dark ? 'โหมดสว่าง' : 'โหมดมืด'}>
          <Icon name={dark ? 'sun' : 'moon'} size={19} />
        </button>
        <NotificationBell />
        <div className="dropdown" ref={ref}>
          <div className="user-chip" onClick={() => setMenu((m) => !m)}>
            <Avatar name={user?.full_name} size={36} />
            <div className="user-meta hide-mobile">
              <div className="u-name">{user?.full_name}</div>
              <div className="u-role">{roleLabel(user?.role)}</div>
            </div>
            <Icon name="chevron-down" size={16} className="hide-mobile" />
          </div>
          {menu && (
            <div className="dropdown-panel menu">
              <div className="dropdown-item" onClick={() => { setMenu(false); nav('/profile') }}>
                <Icon name="user" size={17} /> โปรไฟล์ของฉัน
              </div>
              <div className="dropdown-item" style={{ color: 'var(--error)' }} onClick={doLogout}>
                <Icon name="logout" size={17} /> ออกจากระบบ
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
