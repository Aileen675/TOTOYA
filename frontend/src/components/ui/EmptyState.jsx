import Icon from '../icons/Icon'

export default function EmptyState({ icon = 'folder', title = 'ยังไม่มีข้อมูล', subtitle, children }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon name={icon} size={44} strokeWidth={1.5} /></div>
      <div className="empty-title">{title}</div>
      {subtitle && <div style={{ fontSize: 13.5 }}>{subtitle}</div>}
      {children && <div className="mt-16">{children}</div>}
    </div>
  )
}
