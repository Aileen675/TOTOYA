/**
 * Icon — SVG เขียนเอง (offline 100% ไม่พึ่ง icon CDN/font)
 * ใช้: <Icon name="plus" size={18} />
 * stroke ใช้ currentColor → สีตามตัวอักษร/คลาส
 */

// path (หรือ array ของ element) ของแต่ละไอคอน — สไตล์ outline เส้น 2px
const PATHS = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  x: 'M18 6L6 18M6 6l12 12',
  plus: 'M12 5v14M5 12h14',
  'plus-circle': ['M12 8v8M8 12h8', { circle: [12, 12, 9] }],
  minus: 'M5 12h14',
  check: 'M20 6L9 17l-5-5',
  'check-circle': ['M9 12l2 2 4-4', { circle: [12, 12, 9] }],
  pencil: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  trash: 'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6',
  search: ['M21 21l-4.3-4.3', { circle: [11, 11, 7] }],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z', { circle: [12, 12, 3] }],
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  login: 'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3',
  sun: ['M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4', { circle: [12, 12, 4] }],
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  user: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', { circle: [12, 7, 4] }],
  users: ['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75', { circle: [9, 7, 4] }],
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  gavel: 'M14 13l-7.5 7.5a2.1 2.1 0 0 1-3-3L11 10M16 16l4-4M17.5 6.5l-4 4M10 3l7 7M2 22h8',
  'bar-chart': 'M12 20V10M18 20V4M6 20v-4',
  'pie-chart': ['M21.2 15.9A10 10 0 1 1 8 2.8', 'M22 12A10 10 0 0 0 12 2v10z'],
  clipboard: ['M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2', { rect: [8, 2, 8, 4, 1] }],
  'clipboard-check': ['M9 14l2 2 4-4M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2', { rect: [8, 2, 8, 4, 1] }],
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
  'file-text': 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8',
  settings: ['M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z', { circle: [12, 12, 3] }],
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-up': 'M18 15l-6-6-6 6',
  'chevron-left': 'M15 18l-6-6 6-6',
  'chevron-right': 'M9 18l6-6-6-6',
  calendar: ['M16 2v4M8 2v4M3 10h18', { rect: [3, 4, 18, 18, 2] }],
  lock: ['M7 11V7a5 5 0 0 1 10 0v4', { rect: [3, 11, 18, 11, 2] }],
  mail: ['M22 6l-10 7L2 6', { rect: [2, 4, 20, 16, 2] }],
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2z',
  building: ['M3 21h18M9 8h1M9 12h1M9 16h1M14 8h1M14 12h1M14 16h1', { rect: [4, 3, 16, 18, 1] }],
  save: 'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8',
  refresh: 'M23 4v6h-6M1 20v-6h6M3.5 9a9 9 0 0 1 14.8-3.4L23 10M1 14l4.7 4.4A9 9 0 0 0 20.5 15',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  grid: [{ rect: [3, 3, 7, 7, 1] }, { rect: [14, 3, 7, 7, 1] }, { rect: [14, 14, 7, 7, 1] }, { rect: [3, 14, 7, 7, 1] }],
  dashboard: [{ rect: [3, 3, 7, 9, 1] }, { rect: [14, 3, 7, 5, 1] }, { rect: [14, 12, 7, 9, 1] }, { rect: [3, 16, 7, 5, 1] }],
  award: ['M8.2 13.9L7 22l5-3 5 3-1.2-8.1', { circle: [12, 8, 6] }],
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z',
  undo: 'M3 7v6h6M3 13a9 9 0 1 0 3-7.7L3 8',
  database: ['M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5', 'M3 12c0 1.7 4 3 9 3s9-1.3 9-3', { ellipse: [12, 5, 9, 3] }],
  history: 'M3 3v5h5M3.05 13A9 9 0 1 0 6 5.3L3 8M12 7v5l4 2',
  filter: 'M22 3H2l8 9.5V19l4 2v-8.5L22 3z',
  'alert-triangle': 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
  info: ['M12 16v-4M12 8h.01', { circle: [12, 12, 10] }],
  key: ['M21 2l-2 2m-7.6 7.6a5 5 0 1 0-7 7 5 5 0 0 0 7-7zm0 0L15 8l3 3 4-4-3-3', { circle: [7.5, 15.5, 1.5] }],
  edit: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z',
  'arrow-left': 'M19 12H5M12 19l-7-7 7-7',
  'arrow-right': 'M5 12h14M12 5l7 7-7 7',
  target: [{ circle: [12, 12, 10] }, { circle: [12, 12, 6] }, { circle: [12, 12, 2] }],
  star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
  folder: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z',
  signature: 'M3 17c3 0 4-8 6-8s2 5 4 5 3-9 5-9M2 21h20',
  sparkles: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM5 3v4M3 5h4M19 17v4M17 19h4',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
  'user-plus': ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M20 8v6M23 11h-6', { circle: [9, 7, 4] }],
  clock: ['M12 7v5l3 2', { circle: [12, 12, 10] }]
}

export default function Icon({ name, size = 20, strokeWidth = 2, className = '', style }) {
  const def = PATHS[name]
  const els = Array.isArray(def) ? def : [def]
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      className={className} style={{ flexShrink: 0, ...style }} aria-hidden="true"
    >
      {els.map((el, i) => {
        if (typeof el === 'string') return <path key={i} d={el} />
        if (el.circle) { const [cx, cy, r] = el.circle; return <circle key={i} cx={cx} cy={cy} r={r} /> }
        if (el.rect) { const [x, y, w, h, rx] = el.rect; return <rect key={i} x={x} y={y} width={w} height={h} rx={rx} /> }
        if (el.ellipse) { const [cx, cy, rx, ry] = el.ellipse; return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} /> }
        return null
      })}
    </svg>
  )
}
