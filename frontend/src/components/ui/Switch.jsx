/** <Switch checked onChange label /> — onChange ส่ง boolean */
export default function Switch({ checked = false, onChange, label, disabled }) {
  return (
    <label className="switch">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} />
      <span className="track" />
      <span className="thumb" />
      {label && <span style={{ fontSize: 14, fontWeight: 600 }}>{label}</span>}
    </label>
  )
}
