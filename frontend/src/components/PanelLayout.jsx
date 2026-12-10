import { Outlet } from 'react-router-dom'
import SideBar from './SideBar'
import '../styles/layout.css'

function PanelLayout({ user, logout }) {
  return (
    <div className="app-layout">
      <SideBar user={user} logout={logout} />
      <main className="app-content">
        <Outlet />
      </main>
    </div>
  )
}

export default PanelLayout
