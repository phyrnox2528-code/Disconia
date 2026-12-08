
import { useState, useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import usePeticion from '../hooks/usePeticion'
import TablaDatos from '../components/TablaDatos'
import EstadoPeticion from '../components/EstadoPeticion'
import FormularioCatalogo from '../components/FormularioCatalogo'
import ConfirmarEliminacion from '../components/ConfirmarEliminacion'

// Listado reutilizable del catálogo
export function ListadoCatalogo({
    titulo,
    singular,
    ruta,
    columnas,
    obtenerTodos,
    eliminar
}) {
    const { usuario } = useAuth()
    const { datos, cargando, error, reintentar } = usePeticion(obtenerTodos)

    const [seleccionado, setSeleccionado] = useState(null)
    const [eliminando, setEliminando] = useState(false)
    const [errorEliminar, setErrorEliminar] = useState('')

    // Solicitar confirmación
    function solicitarEliminacion(registro) {
        setErrorEliminar('')
        setSeleccionado(registro)
    }

    // Eliminar el registro seleccionado
    async function confirmarEliminacion() {
        setEliminando(true)
        setErrorEliminar('')

        try {
            await eliminar(seleccionado.id)
            setSeleccionado(null)
            reintentar()
        } catch (err) {
            setErrorEliminar(err.message)
        } finally {
            setEliminando(false)
        }
    }

    const columnasTabla = [
        ...columnas,
        {
            clave: 'acciones',
            titulo: 'Acciones',
            render: registro => (
                <div className="acciones-tabla">
                    <Link to={`${ruta}/${registro.id}/editar`}>
                        Editar
                    </Link>

                    {usuario?.rol === 'admin' && (
                        <button
                            type="button"
                            className="boton-peligro"
                            onClick={() => solicitarEliminacion(registro)}
                        >
                            Eliminar
                        </button>
                    )}
                </div>
            )
        }
    ]

    return (
        <section>
            <div className="encabezado-catalogo">
                <h1>{titulo}</h1>

                <Link
                    className="boton-primario"
                    to={`${ruta}/nuevo`}
                >
                    Nuevo {singular}
                </Link>
            </div>

            <EstadoPeticion
                cargando={cargando}
                error={error}
                reintentar={reintentar}
            />

            {!cargando && !error && datos && (
                datos.length > 0 ? (
                    <TablaDatos
                        columnas={columnasTabla}
                        datos={datos}
                    />
                ) : (
                    <p className="mensaje">
                        No hay registros disponibles.
                    </p>
                )
            )}

            {seleccionado && (
                <ConfirmarEliminacion
                    nombre={seleccionado.nombre}
                    eliminando={eliminando}
                    error={errorEliminar}
                    onConfirmar={confirmarEliminacion}
                    onCancelar={() => setSeleccionado(null)}
                />
            )}
        </section>
    )
}

// Formulario para crear o editar registros
export function EdicionCatalogo({
    singular,
    ruta,
    campos,
    valoresIniciales,
    obtenerUno,
    crear,
    actualizar,
    validar
}) {
    const { id } = useParams()

    const peticion = useCallback(
        () => id ? obtenerUno(id) : Promise.resolve(null),
        [id, obtenerUno]
    )

    const { datos, cargando, error, reintentar } = usePeticion(peticion)

    if (cargando || error) {
        return (
            <EstadoPeticion
                cargando={cargando}
                error={error}
                reintentar={reintentar}
            />
        )
    }

    return (
        <EditorCatalogo
            key={id || 'nuevo'}
            id={id}
            singular={singular}
            ruta={ruta}
            campos={campos}
            iniciales={{ ...valoresIniciales, ...datos }}
            crear={crear}
            actualizar={actualizar}
            validar={validar}
        />
    )
}

// Gestionar los datos del formulario
function EditorCatalogo({
    id,
    singular,
    ruta,
    campos,
    iniciales,
    crear,
    actualizar,
    validar
}) {
    const navigate = useNavigate()

    const [datos, setDatos] = useState(iniciales)
    const [errores, setErrores] = useState({})
    const [errorApi, setErrorApi] = useState('')
    const [enviando, setEnviando] = useState(false)

    // Actualizar los campos
    function cambiar(evento) {
        const { name, value } = evento.target

        setDatos(anterior => ({
            ...anterior,
            [name]: value
        }))

        setErrores(anterior => ({
            ...anterior,
            [name]: ''
        }))
    }

    // Validar y guardar los datos
    async function enviar(evento) {
        evento.preventDefault()

        const erroresFormulario = validar(datos)

        setErrores(erroresFormulario)
        setErrorApi('')

        if (Object.keys(erroresFormulario).length > 0) {
            return
        }

        setEnviando(true)

        try {
            if (id) {
                await actualizar(id, datos)
            } else {
                await crear(datos)
            }

            navigate(ruta)

        } catch (err) {
            setErrorApi(err.message)
        } finally {
            setEnviando(false)
        }
    }

    return (
        <section>
            <h1>
                {id ? 'Editar' : 'Nuevo'} {singular}
            </h1>

            <FormularioCatalogo
                campos={campos}
                datos={datos}
                errores={errores}
                errorApi={errorApi}
                enviando={enviando}
                onCambiar={cambiar}
                onEnviar={enviar}
                onCancelar={() => navigate(ruta)}
            />
        </section>
    )
}

