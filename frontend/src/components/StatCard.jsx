import Icon from './Icon'

function StatCard({ label, value, note, icon, accent }) {
  return (
    <article className={`stat-card stat-${accent}`}>
      <div className="stat-card-top">
        <span className="stat-icon">
          <Icon name={icon} size={20} />
        </span>
        <span className="stat-note">{note}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </article>
  )
}

export default StatCard
