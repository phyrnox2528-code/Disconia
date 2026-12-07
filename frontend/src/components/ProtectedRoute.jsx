import { Navigate, Outlet, useLocation } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import EstadoPeticion from './EstadoPeticion'

// solo deja pasar a las vistas privadas si hay una sesión activa
function ProtectedRoute() {
  const { usuario, cargando } = useAuth()
  const ubicacion = useLocation()

  if (cargando) return <EstadoPeticion cargando />
  if (!usuario) return <Navigate to="/login" replace state={{ desde: ubicacion }} />

  return <Outlet />
}

export default ProtectedRoute
