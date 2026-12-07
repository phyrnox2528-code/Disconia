import { Outlet } from 'react-router-dom'
import SideBar from './SideBar'

// arma la estructura del panel: menú lateral y contenido
function PanelLayout() {
  return (
    <div className="app">
      <SideBar />
      <main className="contenido-principal">
        <Outlet />
      </main>
    </div>
  )
}

export default PanelLayout
