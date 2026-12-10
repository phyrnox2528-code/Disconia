import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import CampoFormulario from '../components/CampoFormulario'
import useAuth from '../hooks/useAuth'
import { validarLogin } from '../utils/validaciones'
import '../auth.css'

// arma la página para iniciar sesión
function Login() {
  const { usuario, login } = useAuth()
  const navigate = useNavigate()
  const ubicacion = useLocation()
  const [datos, setDatos] = useState({ correo: '', contrasena: '' })
  const [errores, setErrores] = useState({})
  const [errorApi, setErrorApi] = useState('')
  const [enviando, setEnviando] = useState(false)

  // si ya hay sesión, no tiene sentido ver el login
  if (usuario) return <Navigate to="/" replace />

  // guarda lo que se escribe en cada campo
  function cambiar(evento) {
    setDatos({ ...datos, [evento.target.name]: evento.target.value })
  }

  // valida y manda las credenciales a la api
  async function enviar(evento) {
    evento.preventDefault()
    setErrorApi('')

    const nuevosErrores = validarLogin(datos)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setEnviando(true)
    try {
      await login(datos)
      navigate(ubicacion.state?.desde?.pathname || '/', { replace: true })
    } catch (error) {
      setErrorApi(error.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="pagina-acceso">
      <section className="tarjeta-acceso">
        <div className="logo">Disco<span>nia</span></div>
        <h1>Iniciar sesión</h1>
        <form onSubmit={enviar} noValidate>
          <CampoFormulario etiqueta="Correo" nombre="correo" type="email" autoComplete="email"
            value={datos.correo} onChange={cambiar} error={errores.correo} />
          <CampoFormulario etiqueta="Contraseña" nombre="contrasena" type="password" autoComplete="current-password"
            value={datos.contrasena} onChange={cambiar} error={errores.contrasena} />
          {errorApi && <p role="alert" className="mensaje mensaje-error">{errorApi}</p>}
          <button type="submit" disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</button>
        </form>
        <p className="texto-suave">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
      </section>
    </main>
  )
}

export default Login
