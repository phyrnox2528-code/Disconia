import { Routes, Route } from 'react-router-dom'
import SideBar from './components/SideBar'
import Panel from './pages/Panel'
import NoEncontrada from './pages/NoEncontrada'
import './App.css'

// junta las páginas principales del panel
function App() {
  return (
    <div className="app">
      <SideBar/>
      <main className="contenido-principal">
        <Routes>
          <Route path="/" element={<Panel />} />
          {/* aquí se irán agregando: /cds, /cds/:id, /cds/nuevo, /artistas, /generos, /clientes, /ventas, /login, /registro */}
          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
