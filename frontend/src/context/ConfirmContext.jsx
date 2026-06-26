import { createContext, useContext, useCallback, useRef, useState } from 'react'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import Icon from '../components/icons/Icon'

const ConfirmCtx = createContext(null)
/** const confirm = useConfirm(); if (await confirm({ message: 'ลบ?' })) {...} */
export const useConfirm = () => useContext(ConfirmCtx)

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null)
  const [busy, setBusy] = useState(false)
  const resolver = useRef(null)

  const confirm = useCallback((opts = {}) => {
    const cfg = typeof opts === 'string' ? { message: opts } : opts
    setState({
      title: cfg.title || 'ยืนยันการทำรายการ',
      message: cfg.message || 'คุณแน่ใจหรือไม่?',
      confirmText: cfg.confirmText || 'ยืนยัน',
      cancelText: cfg.cancelText || 'ยกเลิก',
      danger: cfg.danger !== false,
      icon: cfg.icon || (cfg.danger === false ? 'info' : 'alert-triangle')
    })
    setBusy(false)
    return new Promise((resolve) => { resolver.current = resolve })
  }, [])

  const close = (result) => { resolver.current?.(result); setState(null) }

  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      <Modal
        open={!!state}
        title={state?.title}
        onClose={() => close(false)}
        footer={state && (
          <>
            <Button variant="ghost" onClick={() => close(false)}>{state.cancelText}</Button>
            <Button variant={state.danger ? 'danger' : 'primary'} onClick={() => close(true)}>{state.confirmText}</Button>
          </>
        )}
      >
        {state && (
          <div className="flex gap-16" style={{ alignItems: 'flex-start' }}>
            <div className="stat-icon" style={{ width: 44, height: 44, background: state.danger ? 'color-mix(in srgb, var(--error) 18%, transparent)' : 'color-mix(in srgb, var(--primary) 18%, transparent)', color: state.danger ? 'var(--error)' : 'var(--primary)' }}>
              <Icon name={state.icon} size={22} />
            </div>
            <p style={{ paddingTop: 6 }}>{state.message}</p>
          </div>
        )}
      </Modal>
    </ConfirmCtx.Provider>
  )
}
