import Icon from './Icon'

function Notice({ tone = 'info', children, title }) {
  const icon = tone === 'success' ? 'check' : tone === 'error' ? 'close' : 'shield'

  return (
    <div className={`notice notice-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className="notice-icon">
        <Icon name={icon} size={18} />
      </span>
      <div>
        {title && <strong>{title}</strong>}
        <div>{children}</div>
      </div>
    </div>
  )
}

export default Notice
