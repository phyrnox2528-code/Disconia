import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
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
import EstadoPeticion from './components/EstadoPeticion'
import './App.css'

// junta las páginas públicas y las privadas del panel
function App() {
    const { usuario, cargando, logout } = useAuth()
    const ubicacion = useLocation()

    if (cargando) {
        return <EstadoPeticion cargando />
    }

    const isAdmin = (usuario?.role || usuario?.rol) === 'admin'

    return (
        <Routes>
            <Route
                path="/login"
                element={
                    usuario
                        ? <Navigate to="/" replace />
                        : <Login />
                }
            />
            <Route
                path="/registro"
                element={
                    usuario
                        ? <Navigate to="/" replace />
                        : <Register />
                }
            />

            <Route
                element={
                    usuario
                        ? <PanelLayout user={usuario} logout={logout} />
                        : (
                            <Navigate
                                to="/login"
                                replace
                                state={{ desde: ubicacion }}
                            />
                        )
                }
            >
                <Route
                    index
                    element={<Dashboard user={usuario} />}
                />
                <Route path="clientes" element={<Clients user={usuario} />} />
                <Route path="clients" element={<Clients user={usuario} />} />
                <Route path="ventas" element={<Sales user={usuario} />} />
                <Route path="sales" element={<Sales user={usuario} />} />
                <Route
                    path="usuarios"
                    element={
                        isAdmin
                            ? <Users user={usuario} />
                            : <Navigate to="/" replace />
                    }
                />
                <Route
                    path="users"
                    element={
                        isAdmin
                            ? <Users user={usuario} />
                            : <Navigate to="/" replace />
                    }
                />

                {/* Artistas */}
                <Route path="artistas" element={<Artistas />} />
                <Route path="artistas/nuevo" element={<ArtistaFormulario />} />
                <Route path="artistas/:id/editar" element={<ArtistaFormulario />} />

                {/* Géneros y categorías */}
                <Route path="generos" element={<Generos />} />
                <Route path="generos/nuevo" element={<GeneroFormulario />} />
                <Route path="generos/:id/editar" element={<GeneroFormulario />} />
                <Route path="categories" element={<Generos />} />

                {/* CDs */}
                <Route path="cds" element={<Cds />} />
                <Route path="cds/nuevo" element={<CdFormulario />} />
                <Route path="cds/:id" element={<CdDetalle />} />
                <Route path="cds/:id/editar" element={<CdFormulario />} />

                {usuario && (
                    <Route
                        path="*"
                        element={<NoEncontrada user={usuario} />}
                    />
                )}
            </Route>

            {!usuario && (
                <Route
                    path="*"
                    element={<NoEncontrada />}
                />
            )}
        </Routes>
    )
}

export default App
