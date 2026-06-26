/** <Tabs tabs={[{key,label,count?}]} active onChange /> */
export default function Tabs({ tabs = [], active, onChange }) {
  return (
    <div className="tabs">
      {tabs.map((t) => (
        <button key={t.key} className={`tab ${active === t.key ? 'active' : ''}`} onClick={() => onChange(t.key)}>
          {t.label}
          {t.count != null && <span className="chip chip-grey" style={{ marginLeft: 7, padding: '1px 7px' }}>{t.count}</span>}
        </button>
      ))}
    </div>
  )
}
