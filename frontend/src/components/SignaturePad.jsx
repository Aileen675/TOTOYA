import { useRef, useEffect, useState } from 'react'
import Button from './ui/Button'

/**
 * SignaturePad — วาดลายเซ็นบน canvas
 * <SignaturePad value={dataUrl} onChange={(dataUrl) => ...} />
 * onChange ถูกเรียกเมื่อวาดเสร็จ (pointerup) คืน dataURL (PNG) หรือ '' เมื่อล้าง
 */
export default function SignaturePad({ value, onChange, height = 180 }) {
  const canvasRef = useRef(null)
  const drawing = useRef(false)
  const last = useRef({ x: 0, y: 0 })
  const [hasInk, setHasInk] = useState(!!value)

  // setup canvas + โหลดลายเซ็นเดิม (value)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ratio = window.devicePixelRatio || 1
    canvas.width = canvas.offsetWidth * ratio
    canvas.height = height * ratio
    const ctx = canvas.getContext('2d')
    ctx.scale(ratio, ratio)
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#111827'
    if (value) {
      const img = new Image()
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.offsetWidth, height)
      img.src = value
      setHasInk(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pos = (e) => {
    const r = canvasRef.current.getBoundingClientRect()
    const t = e.touches?.[0]
    return { x: (t ? t.clientX : e.clientX) - r.left, y: (t ? t.clientY : e.clientY) - r.top }
  }
  const start = (e) => { e.preventDefault(); drawing.current = true; last.current = pos(e) }
  const move = (e) => {
    if (!drawing.current) return
    e.preventDefault()
    const ctx = canvasRef.current.getContext('2d')
    const p = pos(e)
    ctx.beginPath(); ctx.moveTo(last.current.x, last.current.y); ctx.lineTo(p.x, p.y); ctx.stroke()
    last.current = p; setHasInk(true)
  }
  const end = () => {
    if (!drawing.current) return
    drawing.current = false
    onChange?.(canvasRef.current.toDataURL('image/png'))
  }
  const clear = () => {
    const c = canvasRef.current
    c.getContext('2d').clearRect(0, 0, c.width, c.height)
    setHasInk(false); onChange?.('')
  }

  return (
    <div>
      <canvas
        ref={canvasRef} className="sig-pad" style={{ height }}
        onMouseDown={start} onMouseMove={move} onMouseUp={end} onMouseLeave={end}
        onTouchStart={start} onTouchMove={move} onTouchEnd={end}
      />
      <div className="flex between center mt-8">
        <span className="faint" style={{ fontSize: 12.5 }}>{hasInk ? 'ลงลายเซ็นแล้ว' : 'กรุณาวาดลายเซ็นในกรอบ'}</span>
        <Button variant="ghost" size="sm" icon="trash" onClick={clear} type="button">ล้างลายเซ็น</Button>
      </div>
    </div>
  )
}
