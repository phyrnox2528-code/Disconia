
import '../catalogo.css'
import { useState, useCallback } from 'react'
import { Link } from 'react-router-dom'

import useAuth from '../hooks/useAuth'
import usePeticion from '../hooks/usePeticion'

import TablaDatos from '../components/TablaDatos'
import Paginacion from '../components/Paginacion'
import EstadoPeticion from '../components/EstadoPeticion'
import ConfirmarEliminacion from '../components/ConfirmarEliminacion'

import { obtenerCds, eliminarCd } from '../services/cdsService'
import { obtenerArtistas } from '../services/artistsService'
import { obtenerGeneros } from '../services/genresService'

const filtrosIniciales = {
    search: '',
    artist: '',
    genre: '',
    year: '',
    minPrice: '',
    maxPrice: '',
    inStock: ''
}

export default function Cds() {

    const { usuario } = useAuth()

    const [filtros, setFiltros] = useState(filtrosIniciales)
    const [pagina, setPagina] = useState(1)

    const [seleccionado, setSeleccionado] = useState(null)
    const [eliminando, setEliminando] = useState(false)
    const [errorEliminar, setErrorEliminar] = useState('')

    const artistas = usePeticion(obtenerArtistas)
    const generos = usePeticion(obtenerGeneros)

    // Consultar CDs utilizando los filtros
    const peticion = useCallback(() => {
        return obtenerCds({
            ...filtros,
            page: pagina,
            limit: 10
        })
    }, [filtros, pagina])

    const { datos, cargando, error, reintentar } = usePeticion(peticion)

    // Actualizar filtros
    function cambiarFiltro(evento) {
        const { name, value } = evento.target

        setFiltros(anterior => ({
            ...anterior,
            [name]: value
        }))

        setPagina(1)
    }

    function limpiarFiltros() {
        setFiltros(filtrosIniciales)
        setPagina(1)
    }

    // Confirmar eliminación
    function solicitarEliminacion(cd) {
        setSeleccionado(cd)
        setErrorEliminar('')
    }

    async function confirmarEliminacion() {
        setEliminando(true)
        setErrorEliminar('')

        try {
            await eliminarCd(seleccionado.id)
            setSeleccionado(null)

            if (datos?.data.length === 1 && pagina > 1) {
                setPagina(anterior => anterior - 1)
            } else {
                reintentar()
            }

        } catch (err) {
            setErrorEliminar(err.message)
        } finally {
            setEliminando(false)
        }
    }

    // Columnas de la tabla
    const columnas = [
        {
    clave: 'titulo',
    titulo: 'Título'
},
        {
            clave: 'artista',
            titulo: 'Artista',
            render: cd => cd.artista?.nombre || 'Sin artista'
        },
        {
            clave: 'genero',
            titulo: 'Género',
            render: cd => cd.genero?.nombre || 'Sin género'
        },
        {
            clave: 'anio',
            titulo: 'Año'
        },
        {
            clave: 'precio',
            titulo: 'Precio',
            render: cd => `$${Number(cd.precio).toFixed(2)}`
        },
        {
            clave: 'stock',
            titulo: 'Existencias',
            render: cd => (
                <span className={
                    cd.stock === 0
                        ? 'stock-agotado'
                        : 'stock-disponible'
                }>
                    {cd.stock === 0 ? 'Agotado' : cd.stock}
                </span>
            )
        },
        {
            clave: 'acciones',
            titulo: 'Acciones',
            render: cd => (
                <div className="acciones-tabla">

                    <Link to={`/cds/${cd.id}/editar`}>
                        Editar
                    </Link>

                    {usuario?.rol === 'admin' && (
                        <button
                            type="button"
                            className="boton-peligro"
                            onClick={() => solicitarEliminacion(cd)}
                        >
                            Eliminar
                        </button>
                    )}

                </div>
            )
        }
    ]

    return (
        <section className="catalogo-vista catalogo-inventario">

            <div className="encabezado-catalogo">
                <h1>Inventario de CDs</h1>

                <Link className="boton-primario" to="/cds/nuevo">
                    Nuevo CD
                </Link>
            </div>

            <div className="filtros-catalogo">

                <label>
                    Buscar por título
                    <input
                        type="search"
                        name="search"
                        placeholder="Buscar CD..."
                        value={filtros.search}
                        onChange={cambiarFiltro}
                    />
                </label>

                <label>
                    Artista
                    <select
                        name="artist"
                        value={filtros.artist}
                        onChange={cambiarFiltro}
                        disabled={artistas.cargando || Boolean(artistas.error)}
                    >
                        <option value="">Todos los artistas</option>

                        {(artistas.datos || []).map(artista => (
                            <option key={artista.id} value={artista.id}>
                                {artista.nombre}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Género
                    <select
                        name="genre"
                        value={filtros.genre}
                        onChange={cambiarFiltro}
                        disabled={generos.cargando || Boolean(generos.error)}
                    >
                        <option value="">Todos los géneros</option>

                        {(generos.datos || []).map(genero => (
                            <option key={genero.id} value={genero.id}>
                                {genero.nombre}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Año
                    <input
                        type="number"
                        name="year"
                        min="1950"
                        max={new Date().getFullYear()}
                        value={filtros.year}
                        onChange={cambiarFiltro}
                        placeholder="Año"
                    />
                </label>

                <label>
                    Precio mínimo
                    <input
                        type="number"
                        name="minPrice"
                        min="0"
                        step="0.01"
                        value={filtros.minPrice}
                        onChange={cambiarFiltro}
                        placeholder="$0.00"
                    />
                </label>

                <label>
                    Precio máximo
                    <input
                        type="number"
                        name="maxPrice"
                        min="0"
                        step="0.01"
                        value={filtros.maxPrice}
                        onChange={cambiarFiltro}
                        placeholder="$0.00"
                    />
                </label>

                <label>
                    Disponibilidad
                    <select
                        name="inStock"
                        value={filtros.inStock}
                        onChange={cambiarFiltro}
                    >
                        <option value="">Todos</option>
                        <option value="true">Disponibles</option>
                        <option value="false">Agotados</option>
                    </select>
                </label>

                <button
                    type="button"
                    className="boton-secundario"
                    onClick={limpiarFiltros}
                >
                    Limpiar filtros
                </button>

            </div>

            <EstadoPeticion
                cargando={artistas.cargando}
                error={artistas.error}
                reintentar={artistas.reintentar}
            />

            <EstadoPeticion
                cargando={generos.cargando}
                error={generos.error}
                reintentar={generos.reintentar}
            />

            <EstadoPeticion
                cargando={cargando}
                error={error}
                reintentar={reintentar}
            />

            {!cargando && !error && datos && (

                <div className="tarjeta-catalogo">

                    <div className="encabezado-tabla">
                        <h2>CDs registrados</h2>

                        <span className="contador-registros">
                            {datos.total} {datos.total === 1 ? 'registro' : 'registros'}
                        </span>
                    </div>

                    {datos.data.length > 0 ? (
                        <>
                            <TablaDatos
                                columnas={columnas}
                                datos={datos.data}
                            />

                            <Paginacion
                                pagina={datos.page}
                                totalPaginas={datos.totalPages}
                                total={datos.total}
                                onCambiarPagina={setPagina}
                            />
                        </>
                    ) : (
                        <p className="catalogo-vacio">
                            No se encontraron CDs.
                        </p>
                    )}

                </div>
            )}

            {seleccionado && (
                <ConfirmarEliminacion
                    nombre={seleccionado.titulo}
                    eliminando={eliminando}
                    error={errorEliminar}
                    onConfirmar={confirmarEliminacion}
                    onCancelar={() => setSeleccionado(null)}
                />
            )}

        </section>
    )
}
