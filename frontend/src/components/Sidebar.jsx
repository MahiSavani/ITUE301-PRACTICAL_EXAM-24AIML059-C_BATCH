import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { getRoleHomePath } from '../context/rolePaths'
import Icon from './Icon'

function Sidebar() {
  const { customer } = useAuth()
  const isCustomer = customer?.role === 'customer'
  const navigation = isCustomer
    ? [
        { to: '/dashboard', label: 'Overview', icon: 'dashboard', end: true },
        { to: '/dashboard/book', label: 'Book a parcel', icon: 'plus' },
        { to: '/dashboard/shipments', label: 'My shipments', icon: 'package' },
        { to: '/dashboard/track', label: 'Track a parcel', icon: 'pin' },
      ]
    : [
        {
          to: getRoleHomePath(customer?.role),
          label: 'Parcel operations',
          icon: 'dashboard',
          end: true,
        },
        { to: '/track', label: 'Track a parcel', icon: 'pin' },
      ]

  return (
    <aside className="dashboard-sidebar">
      <span className="sidebar-label">Workspace</span>
      <nav aria-label="Dashboard navigation" className="sidebar-nav">
        {navigation.map((item) => (
          <NavLink
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            end={item.end}
            key={item.to}
            to={item.to}
          >
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-help">
        <span className="help-icon">
          <Icon name="shield" size={18} />
        </span>
        <strong>Need a hand?</strong>
        <p>We’re here to help make every delivery feel simple.</p>
        <a href="mailto:support@swiftparcel.example">Contact support</a>
      </div>
    </aside>
  )
}

export default Sidebar
