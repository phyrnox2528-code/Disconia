import '../catalogo.css'
import { useState, useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import usePeticion from '../hooks/usePeticion'
import useEliminacion from '../hooks/useEliminacion'
import TablaDatos from '../components/TablaDatos'
import EstadoPeticion from '../components/EstadoPeticion'
import FormularioCatalogo from '../components/FormularioCatalogo'
import ConfirmarEliminacion from '../components/ConfirmarEliminacion'
import ModalCatalogo from '../components/ModalCatalogo'

// Listado reutilizable del catálogo
export function ListadoCatalogo({
    titulo,
    singular,
    ruta,
    columnas,
    obtenerTodos,
    eliminar,
    formulario,
    mostrarFormulario = false
}) {
    const { usuario } = useAuth()
    const { id } = useParams()

    const {
        datos,
        cargando,
        error,
        reintentar
    } = usePeticion(obtenerTodos)

    const {
        seleccionado,
        eliminando,
        errorEliminar,
        solicitarEliminacion,
        cancelarEliminacion,
        confirmarEliminacion
    } = useEliminacion(eliminar, reintentar)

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
        <section className="catalogo-vista">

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
                <div className="tarjeta-catalogo">

                    <div className="encabezado-tabla">

                        <h2>{titulo} registrados</h2>

                        <span className="contador-registros">
                            {datos.length} {datos.length === 1 ? 'registro' : 'registros'}
                        </span>

                    </div>

                    {datos.length > 0 ? (
                        <TablaDatos
                            columnas={columnasTabla}
                            datos={datos}
                        />
                    ) : (
                        <p className="catalogo-vacio">
                            No hay registros disponibles.
                        </p>
                    )}

                </div>
            )}

            {seleccionado && (
                <ConfirmarEliminacion
                    nombre={seleccionado.nombre}
                    eliminando={eliminando}
                    error={errorEliminar}
                    onConfirmar={confirmarEliminacion}
                    onCancelar={cancelarEliminacion}
                />
            )}

            {mostrarFormulario && formulario && (
                <EdicionCatalogo
                    key={id || 'nuevo'}
                    {...formulario}
                    singular={singular}
                    ruta={ruta}
                    onGuardado={reintentar}
                />
            )}

        </section>
    )
}

// Modal para registrar o editar
export function EdicionCatalogo({
    singular,
    ruta,
    campos,
    valoresIniciales,
    obtenerUno,
    crear,
    actualizar,
    validar,
    onGuardado
}) {
    const { id } = useParams()
    const navigate = useNavigate()
    const [enviando, setEnviando] = useState(false)

    const peticion = useCallback(
        () => id ? obtenerUno(id) : Promise.resolve(null),
        [id, obtenerUno]
    )

    const {
        datos,
        cargando,
        error,
        reintentar
    } = usePeticion(peticion)

    // Cerrar el formulario
    function cerrar() {
        if (!enviando) {
            navigate(ruta, { replace: true })
        }
    }

    // Actualizar la tabla después de guardar
    function guardado() {
        onGuardado?.()
        navigate(ruta, { replace: true })
    }

    return (
        <ModalCatalogo
            titulo={`${id ? 'Editar' : 'Nuevo'} ${singular}`}
            bloqueado={enviando}
            onCerrar={cerrar}
        >

            {cargando || error ? (
                <>
                    <EstadoPeticion
                        cargando={cargando}
                        error={error}
                        reintentar={reintentar}
                    />

                    <div className="acciones-formulario">
                        <button
                            type="button"
                            className="boton-secundario"
                            onClick={cerrar}
                        >
                            Cancelar
                        </button>
                    </div>
                </>
            ) : (
                <EditorCatalogo
                    id={id}
                    campos={campos}
                    iniciales={{ ...valoresIniciales, ...datos }}
                    crear={crear}
                    actualizar={actualizar}
                    validar={validar}
                    enviando={enviando}
                    setEnviando={setEnviando}
                    onGuardado={guardado}
                    onCancelar={cerrar}
                />
            )}

        </ModalCatalogo>
    )
}

// Gestionar los datos del formulario
function EditorCatalogo({
    id,
    campos,
    iniciales,
    crear,
    actualizar,
    validar,
    enviando,
    setEnviando,
    onGuardado,
    onCancelar
}) {
    const [datos, setDatos] = useState(iniciales)
    const [errores, setErrores] = useState({})
    const [errorApi, setErrorApi] = useState('')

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

        if (enviando) return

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

            onGuardado()

        } catch (err) {
            setErrorApi(err.message)
        } finally {
            setEnviando(false)
        }
    }

    return (
        <FormularioCatalogo
            campos={campos}
            datos={datos}
            errores={errores}
            errorApi={errorApi}
            enviando={enviando}
            onCambiar={cambiar}
            onEnviar={enviar}
            onCancelar={onCancelar}
        />
    )
}