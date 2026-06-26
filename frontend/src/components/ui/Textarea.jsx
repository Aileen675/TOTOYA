export default function Textarea({ label, value = '', onChange, error, required, rows = 3, placeholder, hint, ...rest }) {
  return (
    <div className="field">
      {label && <label className="field-label">{label}{required && <span className="req">*</span>}</label>}
      <textarea
        className={`textarea ${error ? 'invalid' : ''}`}
        rows={rows} value={value ?? ''} placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
        {...rest}
      />
      {hint && !error && <span className="faint" style={{ fontSize: 12.5 }}>{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </div>
  )
}
