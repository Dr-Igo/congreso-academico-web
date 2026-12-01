import { Navigate, useLocation } from 'react-router-dom'
import { roleCanAccess, useAuth } from '../lib/auth'

function ProtectedRoute({ allowedRoles, children }) {
  const location = useLocation()
  const { session, loading, sessionError } = useAuth()
  if (loading) return <p className="hu1-container" role="status">Validando sesión…</p>
  if (sessionError) return <p className="hu1-container" role="alert">{sessionError} Recargue la página.</p>

  if (!session) {
    return (
      <Navigate
        replace
        state={{ from: `${location.pathname}${location.search}` }}
        to="/iniciar-sesion"
      />
    )
  }

  if (!roleCanAccess(session.role, allowedRoles)) {
    return (
      <Navigate
        replace
        state={{ requestedPath: location.pathname }}
        to="/acceso-denegado"
      />
    )
  }

  return children
}

export default ProtectedRoute
