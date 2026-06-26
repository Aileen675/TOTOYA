import { createContext, useContext, useCallback, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../components/icons/Icon'

const NotifyCtx = createContext(null)
export const useNotify = () => useContext(NotifyCtx)

const ICONS = { success: 'check-circle', error: 'alert-triangle', info: 'info', warning: 'alert-triangle' }

export function NotifyProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const remove = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const push = useCallback((message, type = 'success', timeout = 3200) => {
    const id = ++idRef.current
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => remove(id), timeout)
  }, [remove])

  // memoize ให้ reference คงที่ (กัน consumer ที่ใส่ notify ใน deps แล้ว effect รันซ้ำทุกครั้งที่ toast เด้ง)
  const value = useMemo(() => ({
    notify: push,
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error', 4200),
    info: (m) => push(m, 'info'),
    warning: (m) => push(m, 'warning')
  }), [push])

  return (
    <NotifyCtx.Provider value={value}>
      {children}
      {createPortal(
        <div className="toast-container">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast-${t.type}`} onClick={() => remove(t.id)}>
              <span className="toast-icon"><Icon name={ICONS[t.type]} size={20} /></span>
              <span className="toast-msg">{t.message}</span>
            </div>
          ))}
        </div>,
        document.body
      )}
    </NotifyCtx.Provider>
  )
}
