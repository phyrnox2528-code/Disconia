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
function SideBar() {
  return (
    <aside className="barra-lateral">
      <div className="logo">Disco<span>nia</span></div>
      <nav className="navegacion" aria-label="Navegación principal">
        {enlaces.map((e) => (
          <NavLink key={e.ruta} to={e.ruta} end={e.fin}>{e.texto}</NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default SideBar
