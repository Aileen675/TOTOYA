/**
 * <Select label value onChange options={[{value,label}]} placeholder error required />
 * options รับได้ทั้ง [{value,label}] หรือ ['a','b']
 */
export default function Select({ label, value = '', onChange, options = [], placeholder, error, required, disabled, ...rest }) {
  const opts = options.map((o) => (typeof o === 'object' ? o : { value: o, label: o }))
  return (
    <div className="field">
      {label && <label className="field-label">{label}{required && <span className="req">*</span>}</label>}
      <select
        className={`select ${error ? 'invalid' : ''}`}
        value={value ?? ''} disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <span className="field-error">{error}</span>}
    </div>
  )
}
