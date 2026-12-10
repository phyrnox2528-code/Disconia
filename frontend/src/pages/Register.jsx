import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import CampoFormulario from '../components/CampoFormulario'
import useAuth from '../hooks/useAuth'
import { validarRegistro } from '../utils/validaciones'
import '../auth.css'

// arma la página para crear una cuenta
function Register() {
  const { usuario, register } = useAuth()
  const navigate = useNavigate()
  const [datos, setDatos] = useState({ nombre: '', correo: '', contrasena: '', confirmacion: '' })
  const [errores, setErrores] = useState({})
  const [errorApi, setErrorApi] = useState('')
  const [enviando, setEnviando] = useState(false)

  // si ya hay sesión, no tiene sentido ver el registro
  if (usuario) return <Navigate to="/" replace />

  // guarda lo que se escribe en cada campo
  function cambiar(evento) {
    setDatos({ ...datos, [evento.target.name]: evento.target.value })
  }

  // valida y manda el registro a la api (muestra el 409 si el correo ya existe)
  async function enviar(evento) {
    evento.preventDefault()
    setErrorApi('')

    const nuevosErrores = validarRegistro(datos)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setEnviando(true)
    try {
      await register(datos)
      navigate('/', { replace: true })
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
        <h1>Crear cuenta</h1>
        <form onSubmit={enviar} noValidate>
          <CampoFormulario etiqueta="Nombre" nombre="nombre" autoComplete="name"
            value={datos.nombre} onChange={cambiar} error={errores.nombre} />
          <CampoFormulario etiqueta="Correo" nombre="correo" type="email" autoComplete="email"
            value={datos.correo} onChange={cambiar} error={errores.correo} />
          <CampoFormulario etiqueta="Contraseña" nombre="contrasena" type="password" autoComplete="new-password"
            value={datos.contrasena} onChange={cambiar} error={errores.contrasena} />
          <CampoFormulario etiqueta="Confirmar contraseña" nombre="confirmacion" type="password" autoComplete="new-password"
            value={datos.confirmacion} onChange={cambiar} error={errores.confirmacion} />
          {errorApi && <p role="alert" className="mensaje mensaje-error">{errorApi}</p>}
          <button type="submit" disabled={enviando}>{enviando ? 'Creando cuenta...' : 'Registrarme'}</button>
        </form>
        <p className="texto-suave">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </section>
    </main>
  )
}

export default Register
