import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import PanelLayout from './components/PanelLayout'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import NoEncontrada from './pages/NoEncontrada'
import Artistas, { ArtistaFormulario } from './pages/Artistas'
import Generos, { GeneroFormulario } from './pages/Generos'
import Cds from './pages/Cds'
import CdFormulario from './pages/CdFormulario'
import CdDetalle from './pages/CdDetalle'
import Clients from './pages/Clients'
import Sales from './pages/Sale'
import Users from './pages/User'
import useAuth from './hooks/useAuth'
import './App.css'

// junta las páginas públicas y las privadas del panel
function App() {
    const { usuario } = useAuth()

    return (
        <Routes>
            {/* públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Register />} />

            {/* privadas: sin sesión redirigen a /login */}
            <Route element={<ProtectedRoute />}>
                <Route element={<PanelLayout />}>
                    <Route
                        path="/"
                        element={<Dashboard user={usuario} />}
                    />
                    <Route path="/clientes" element={<Clients user={usuario} />} />
                    <Route path="/ventas" element={<Sales user={usuario} />} />
                    <Route path="/usuarios" element={<Users user={usuario} />} />
                    <Route path="/users" element={<Users user={usuario} />} />

                    {/* Artistas */}
                    <Route path="/artistas" element={<Artistas />} />
                    <Route path="/artistas/nuevo" element={<ArtistaFormulario />} />
                    <Route path="/artistas/:id/editar" element={<ArtistaFormulario />} />

                    {/* Géneros */}
                    <Route path="/generos" element={<Generos />} />
                    <Route path="/generos/nuevo" element={<GeneroFormulario />} />
                    <Route path="/generos/:id/editar" element={<GeneroFormulario />} />

                    {/* CDs */}
                    <Route path="/cds" element={<Cds />} />
                    <Route path="/cds/nuevo" element={<CdFormulario />} />
                    <Route path="/cds/:id" element={<CdDetalle />} />
                    <Route path="/cds/:id/editar" element={<CdFormulario />} />
                </Route>
            </Route>

            {/* Página no encontrada */}
            <Route path="*" element={<NoEncontrada />} />
        </Routes>
    )
}

export default App
