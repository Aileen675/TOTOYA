import { Loading } from './Spinner'
import EmptyState from './EmptyState'

/**
 * <Table columns data loading rowKey empty />
 * columns: [{ key, title, render?(row,i), align?, width?, label? }]
 *   - render คืน node ที่จะแสดง (ถ้าไม่ใส่ใช้ row[key])
 *   - บนมือถือ table จะกลายเป็น card stack (ใช้ data-label จาก title)
 */
export default function Table({ columns = [], data = [], loading = false, rowKey = 'id', empty, onRowClick }) {
  if (loading) return <Loading />
  if (!data.length) return empty || <EmptyState />
  return (
    <div className="table-wrap">
      <table className="table responsive">
        <thead>
          <tr>{columns.map((c) => <th key={c.key} className={c.align === 'center' ? 'th-center' : c.align === 'right' ? 'col-actions' : ''} style={c.width ? { width: c.width } : undefined}>{c.title}</th>)}</tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={row[rowKey] ?? i} onClick={onRowClick ? () => onRowClick(row) : undefined} style={onRowClick ? { cursor: 'pointer' } : undefined}>
              {columns.map((c) => (
                <td
                  key={c.key}
                  data-label={typeof c.title === 'string' ? c.title : c.label || ''}
                  className={c.align === 'center' ? 'td-center' : c.align === 'right' ? 'col-actions' : ''}
                >
                  {c.render ? c.render(row, i) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
