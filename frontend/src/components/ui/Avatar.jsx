import { initials } from '../../lib/format'

export default function Avatar({ name = '', src, size = 40 }) {
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {src ? <img src={src} alt={name} /> : initials(name)}
    </div>
  )
}
