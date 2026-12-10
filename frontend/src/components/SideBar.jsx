import { NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'

const enlaces = [
  { ruta: '/', texto: 'Panel', fin: true },
  { ruta: '/cds', texto: 'Inventario (CDs)' },
  { ruta: '/artistas', texto: 'Artistas' },
  { ruta: '/generos', texto: 'Géneros' },
  { ruta: '/clientes', texto: 'Clientes' },
  { ruta: '/ventas', texto: 'Ventas' },
]

// crea el menú lateral del panel de administración
function SideBar() {
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()

  // cierra la sesión y regresa al inicio de sesión
  function salir() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="barra-lateral">
      <div className="logo">Disco<span>nia</span></div>
      <nav className="navegacion" aria-label="Navegación principal">
        {enlaces.map((e) => (
          <NavLink key={e.ruta} to={e.ruta} end={e.fin}>{e.texto}</NavLink>
        ))}
        {usuario?.role === 'admin' && (
          <NavLink to="/users">
            Usuarios
          </NavLink>
        )}
      </nav>
      <div className="usuario-activo">
        <p className="usuario-nombre">{usuario?.nombre}</p>
        <p className="usuario-rol">{usuario?.rol === 'admin' ? 'Administrador' : 'Vendedor'}</p>
        <button type="button" className="boton-salir" onClick={salir}>Cerrar sesión</button>
      </div>
    </aside>
  )
}

export default SideBar
