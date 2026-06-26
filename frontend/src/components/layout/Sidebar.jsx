import { NavLink } from 'react-router-dom'
import Icon from '../icons/Icon'
import { useAuth } from '../../context/AuthContext'
import { navFor } from './nav'

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth()
  const items = navFor(user?.role)

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <div className="logo"><Icon name="award" size={22} /></div>
        <div>
          <div className="brand-name gradient-text">ระบบประเมินบุคลากร</div>
          <div className="brand-sub">Personnel Evaluation</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {items.map((it, i) =>
          it.section ? (
            <div key={`s${i}`} className="nav-section">{it.section}</div>
          ) : (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon name={it.icon} size={19} />
              <span>{it.label}</span>
            </NavLink>
          )
        )}
      </nav>
    </aside>
  )
}
