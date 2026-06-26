import Icon from '../icons/Icon'

/** <Pagination page total pageSize onChange /> — client-side */
export default function Pagination({ page = 1, total = 0, pageSize = 10, onChange }) {
  const pages = Math.ceil(total / pageSize)
  if (pages <= 1) return null
  const nums = []
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i)
    else if (nums[nums.length - 1] !== '...') nums.push('...')
  }
  return (
    <div className="pagination">
      <button className="page-btn" disabled={page <= 1} onClick={() => onChange(page - 1)}><Icon name="chevron-left" size={16} /></button>
      {nums.map((n, i) => n === '...'
        ? <span key={`d${i}`} className="muted" style={{ padding: '0 4px' }}>…</span>
        : <button key={n} className={`page-btn ${n === page ? 'active' : ''}`} onClick={() => onChange(n)}>{n}</button>)}
      <button className="page-btn" disabled={page >= pages} onClick={() => onChange(page + 1)}><Icon name="chevron-right" size={16} /></button>
    </div>
  )
}
