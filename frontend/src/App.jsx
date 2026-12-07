import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import PanelLayout from './components/PanelLayout'
import Panel from './pages/Panel'
import Login from './pages/Login'
import Register from './pages/Register'
import NoEncontrada from './pages/NoEncontrada'
import './App.css'

// junta las páginas públicas y las privadas del panel
function App() {
  return (
    <Routes>
      {/* públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Register />} />

      {/* privadas: sin sesión redirigen a /login */}
      <Route element={<ProtectedRoute />}>
        <Route element={<PanelLayout />}>
          <Route path="/" element={<Panel />} />
          {/* aquí se irán agregando: /cds, /cds/:id, /cds/nuevo, /artistas, /generos, /clientes, /ventas */}
        </Route>
      </Route>

      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  )
}

export default App
