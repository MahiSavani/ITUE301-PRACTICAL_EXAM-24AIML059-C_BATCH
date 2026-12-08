import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { getRoleHomePath } from '../context/rolePaths'

function ProtectedRoute({ allowedRoles }) {
  const { customer, isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(customer?.role)) {
    return <Navigate to={getRoleHomePath(customer?.role)} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
