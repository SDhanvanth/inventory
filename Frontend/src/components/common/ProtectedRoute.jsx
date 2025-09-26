import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import LoadingSpinner from './LoadingSpinner'

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const location = useLocation()
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth)

  // Debug logs
  console.log('ProtectedRoute - isAuthenticated:', isAuthenticated)
  console.log('ProtectedRoute - user:', user)
  console.log('ProtectedRoute - userType:', user?.UserType?.type_name)
  console.log('ProtectedRoute - allowedRoles:', allowedRoles)

  if (loading) {
    return <LoadingSpinner fullScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  const userType = user?.UserType?.type_name
  
  if (allowedRoles.length > 0 && !allowedRoles.includes(userType)) {
    console.error('Access denied - userType:', userType, 'allowedRoles:', allowedRoles)
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute