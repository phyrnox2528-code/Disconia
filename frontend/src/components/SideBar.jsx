import { useState } from 'react'
import { NavLink } from 'react-router-dom'

const enlaces = [
  { ruta: '/', texto: 'Panel', fin: true },
  { ruta: '/cds', texto: 'Inventario (CDs)' },
  { ruta: '/artistas', texto: 'Artistas' },
  { ruta: '/generos', texto: 'Géneros' },
  { ruta: '/clientes', texto: 'Clientes' },
  { ruta: '/ventas', texto: 'Ventas' },
]

// crea el menú lateral del panel de administración
function SideBar({ user, logout }) {
  const [open, setOpen] = useState(false)

  function closeMenu() {
    setOpen(false)
  }

  function salir() {
    closeMenu()
    logout()
  }

  return (
    <aside className={`barra-lateral ${open ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="logo">Disco<span>nia</span></div>
        <button
          className="menu-toggle"
          type="button"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          aria-controls="sidebar-navigation"
          onClick={() => setOpen(previous => !previous)}
        >
          ☰
        </button>
      </div>
      <nav
        id="sidebar-navigation"
        className="navegacion"
        aria-label="Navegación principal"
      >
        {enlaces.map((e) => (
          <NavLink
            key={e.ruta}
            to={e.ruta}
            end={e.fin}
            onClick={closeMenu}
          >
            {e.texto}
          </NavLink>
        ))}
        {(user?.role || user?.rol) === 'admin' && (
          <NavLink to="/users" onClick={closeMenu}>
            Usuarios
          </NavLink>
        )}
      </nav>
      <div className="usuario-activo">
        <p className="usuario-nombre">{user?.nombre || user?.name}</p>
        <p className="usuario-rol">
          {(user?.role || user?.rol) === 'admin' ? 'Administrador' : 'Vendedor'}
        </p>
        <button type="button" className="boton-salir" onClick={salir}>Cerrar sesión</button>
      </div>
    </aside>
  )
}

export default SideBar
