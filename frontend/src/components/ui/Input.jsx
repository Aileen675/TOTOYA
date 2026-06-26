import Icon from '../icons/Icon'

/**
 * <Input label value onChange error required type icon placeholder />
 * onChange ส่งค่า string ตรง ๆ (ไม่ใช่ event) เพื่อใช้ง่าย
 */
export default function Input({
  label, value = '', onChange, error, required, type = 'text',
  icon, placeholder, hint, disabled, ...rest
}) {
  const field = (
    <input
      className={`input ${error ? 'invalid' : ''}`}
      type={type} value={value ?? ''} disabled={disabled}
      placeholder={placeholder}
      onChange={(e) => onChange?.(e.target.value)}
      {...rest}
    />
  )
  return (
    <div className="field">
      {label && <label className="field-label">{label}{required && <span className="req">*</span>}</label>}
      {icon ? <div className="input-icon"><Icon name={icon} size={17} />{field}</div> : field}
      {hint && !error && <span className="faint" style={{ fontSize: 12.5 }}>{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </div>
  )
}
