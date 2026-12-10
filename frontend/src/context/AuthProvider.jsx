import { useEffect, useState } from 'react'
import { AuthContext } from './AuthContext'
import { borrarToken, guardarToken, leerToken } from '../services/api'
import { iniciarSesion, obtenerPerfil, registrarUsuario } from '../services/authService'

// comparte la sesión con toda la aplicación
function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  // si hay token guardado, primero se comprueba con la api antes de mostrar la pantalla
  const [cargando, setCargando] = useState(() => Boolean(leerToken()))

  // recupera la sesión al recargar la página
  useEffect(() => {
    if (!leerToken()) return
    let activo = true

    obtenerPerfil()
      .then((perfil) => { if (activo) setUsuario(perfil) })
      .catch(() => borrarToken())
      .finally(() => { if (activo) setCargando(false) })

    return () => { activo = false }
  }, [])

  // cierra la sesión si la api avisa que el token ya no sirve
  useEffect(() => {
    const cerrar = () => setUsuario(null)
    window.addEventListener('disconia:sesion-expirada', cerrar)
    return () => window.removeEventListener('disconia:sesion-expirada', cerrar)
  }, [])

  // inicia sesión y guarda el token
  async function login(datos) {
    const sesion = await iniciarSesion(datos)
    guardarToken(sesion.token)
    setUsuario(sesion.usuario)
  }

  // registra al usuario y deja la sesión iniciada
  async function register(datos) {
    const sesion = await registrarUsuario(datos)
    guardarToken(sesion.token)
    setUsuario(sesion.usuario)
  }

  // cierra la sesión
  function logout() {
    borrarToken()
    setUsuario(null)
  }

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider //hola buenos dias
