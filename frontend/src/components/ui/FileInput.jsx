import { useRef, useState } from 'react'
import { api, errMsg } from '../../lib/api'
import Icon from '../icons/Icon'
import Spinner from './Spinner'

/**
 * <FileInput label value onChange />
 * - value = path ไฟล์ (string) เช่น /api/uploads/xxx.pdf
 * - เมื่อเลือกไฟล์ → อัปโหลดไป POST /upload แล้ว onChange(file_path)
 */
export default function FileInput({ label, value, onChange, onError, accept }) {
  const ref = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [name, setName] = useState('')

  const pick = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setName(file.name)
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const { data } = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      onChange?.(data.data.file_path, data.data)
    } catch (err) {
      onError?.(errMsg(err, 'อัปโหลดไฟล์ไม่สำเร็จ'))
      setName('')
    } finally {
      setUploading(false)
      if (ref.current) ref.current.value = ''
    }
  }

  return (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      {value ? (
        <div className="flex center between" style={{ gap: 10, padding: '10px 13px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', background: 'var(--input-bg)' }}>
          <a className="flex center gap-8 link" href={value} target="_blank" rel="noreferrer" style={{ minWidth: 0 }}>
            <Icon name="file" size={16} />
            <span className="nowrap" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{name || 'ดูไฟล์ที่แนบ'}</span>
          </a>
          <button type="button" className="modal-close" onClick={() => { onChange?.(''); setName('') }} title="ลบไฟล์">
            <Icon name="x" size={16} />
          </button>
        </div>
      ) : (
        <div className="file-drop" onClick={() => ref.current?.click()}>
          {uploading
            ? <span className="flex center gap-8" style={{ justifyContent: 'center' }}><Spinner /> กำลังอัปโหลด...</span>
            : <span className="flex center gap-8" style={{ justifyContent: 'center' }}><Icon name="upload" size={18} /> คลิกเพื่อเลือกไฟล์ (PDF/รูปภาพ)</span>}
        </div>
      )}
      <input ref={ref} type="file" accept={accept || 'image/*,application/pdf,.doc,.docx'} hidden onChange={pick} />
    </div>
  )
}
