import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import Icon from './Icon'
import { Brand } from './Navbar'
import Sidebar from './Sidebar'

function DashboardLayout() {
  const { customer, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = () => {
    signOut()
    navigate('/')
  }

  return (
    <div className="dashboard-shell">
      <header className="dashboard-header">
        <Brand />
        <div className="dashboard-header-right">
          <span className="welcome-label">
            Welcome back, <strong>{customer?.name?.split(' ')[0] || 'there'}</strong>
          </span>
          <span className="avatar" aria-hidden="true">
            {customer?.name?.charAt(0)?.toUpperCase() || 'S'}
          </span>
          <button className="sign-out-button" onClick={handleSignOut} type="button">
            <Icon name="logout" size={17} />
            <span>Sign out</span>
          </button>
        </div>
      </header>
      <div className="dashboard-frame">
        <Sidebar />
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
