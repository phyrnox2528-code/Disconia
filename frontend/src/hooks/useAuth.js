import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

// da acceso a la sesión desde cualquier componente
export default function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return contexto
}
