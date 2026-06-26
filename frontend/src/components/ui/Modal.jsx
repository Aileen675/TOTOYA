import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../icons/Icon'

/**
 * <Modal open title onClose size="lg|xl" footer={<>...</>}>เนื้อหา</Modal>
 * - ปิดด้วย ESC หรือคลิกพื้นหลัง
 * - ล็อก scroll ของ body ระหว่างเปิด
 */
export default function Modal({ open, title, onClose, children, footer, size, closeOnOverlay = true }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, onClose])

  if (!open) return null
  const sizeCls = size === 'lg' ? 'modal-lg' : size === 'xl' ? 'modal-xl' : ''
  return createPortal(
    <div className="modal-overlay" onMouseDown={(e) => { if (closeOnOverlay && e.target === e.currentTarget) onClose?.() }}>
      <div className={`modal ${sizeCls}`} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="modal-title">{title}</div>
          <button className="modal-close" onClick={onClose} aria-label="ปิด"><Icon name="x" size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>,
    document.body
  )
}
