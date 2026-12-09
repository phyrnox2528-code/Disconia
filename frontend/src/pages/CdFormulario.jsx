import { useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import usePeticion from '../hooks/usePeticion'
import CampoFormulario from '../components/CampoFormulario'
import EstadoPeticion from '../components/EstadoPeticion'
import ModalCd from '../components/ModalCd'

import { obtenerCd, crearCd, actualizarCd } from '../services/cdsService'
import { obtenerArtistas } from '../services/artistsService'
import { obtenerGeneros } from '../services/genresService'

import { validarCd } from '../utils/catalogoValidaciones'

// Valores iniciales
const valoresIniciales = {
    titulo: '',
    anio: '',
    precio: '',
    stock: '',
    portada: '',
    artistaId: '',
    generoId: ''
}

// Página de registro y edición
export default function CdFormulario() {
    const { id } = useParams()

    return <CargaFormulario key={id || 'nuevo'} id={id} />
}

// Cargar los datos del formulario
function CargaFormulario({ id }) {

    const navigate = useNavigate()
    const [enviando, setEnviando] = useState(false)

    const peticion = useCallback(async () => {

        const [artistas, generos, cd] = await Promise.all([
            obtenerArtistas(),
            obtenerGeneros(),
            id ? obtenerCd(id) : Promise.resolve(null)
        ])

        return { artistas, generos, cd }

    }, [id])

    const {
        datos,
        cargando,
        error,
        reintentar
    } = usePeticion(peticion)

    const contenido = cargando || error ? (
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
                    onClick={() => navigate('/cds')}
                >
                    Cancelar
                </button>
            </div>
        </>
    ) : datos && (
        <EditorCd
            id={id}
            artistas={datos.artistas}
            generos={datos.generos}
            cd={datos.cd}
            enviando={enviando}
            setEnviando={setEnviando}
        />
    )

    // Mostrar modal cuando se edita
    if (id) {
        return (
            <ModalCd titulo="Editar CD" bloqueado={enviando}>
                {contenido}
            </ModalCd>
        )
    }

    // Mantener la página de registro
    return contenido
}

// Gestionar el formulario
function EditorCd({
    id,
    artistas,
    generos,
    cd,
    enviando,
    setEnviando
}) {

    const navigate = useNavigate()

    const [datos, setDatos] = useState(
        cd ? {
            titulo: cd.titulo,
            anio: cd.anio,
            precio: cd.precio,
            stock: cd.stock,
            portada: cd.portada || '',
            artistaId: cd.artista?.id || '',
            generoId: cd.genero?.id || ''
        } : valoresIniciales
    )

    const [errores, setErrores] = useState({})
    const [errorApi, setErrorApi] = useState('')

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

    // Validar y guardar el CD
    async function enviar(evento) {
        evento.preventDefault()

        if (enviando) return

        const datosLimpios = {
            ...datos,
            titulo: datos.titulo.trim(),
            portada: datos.portada.trim()
        }

        const erroresFormulario = validarCd(datosLimpios)

        setErrores(erroresFormulario)
        setErrorApi('')

        if (Object.keys(erroresFormulario).length > 0) {
            return
        }

        setEnviando(true)

        try {
            if (id) {
    await actualizarCd(id, datosLimpios)
} else {
    await crearCd(datosLimpios)
}

navigate('/cds', { replace: true })

        } catch (err) {
            setErrorApi(err.message)
        } finally {
            setEnviando(false)
        }
    }

    return (
        <section>

            {!id && <h1>Nuevo CD</h1>}

            <div className="formulario">

                <form onSubmit={enviar} noValidate>

                    <CampoFormulario
                        etiqueta="Título"
                        nombre="titulo"
                        value={datos.titulo}
                        onChange={cambiar}
                        error={errores.titulo}
                        maxLength={100}
                        disabled={enviando}
                    />

                    <CampoFormulario
                        etiqueta="Año de lanzamiento"
                        nombre="anio"
                        type="number"
                        min={1950}
                        max={new Date().getFullYear()}
                        value={datos.anio}
                        onChange={cambiar}
                        error={errores.anio}
                        disabled={enviando}
                    />

                    <CampoFormulario
                        etiqueta="Precio (MXN)"
                        nombre="precio"
                        type="number"
                        min="0.01"
                        step="any"
                        value={datos.precio}
                        onChange={cambiar}
                        error={errores.precio}
                        disabled={enviando}
                    />

                    <CampoFormulario
                        etiqueta="Existencias"
                        nombre="stock"
                        type="number"
                        min={0}
                        step={1}
                        value={datos.stock}
                        onChange={cambiar}
                        error={errores.stock}
                        disabled={enviando}
                    />

                    <label className="campo-formulario">
                        Artista

                        <select
                            name="artistaId"
                            value={datos.artistaId}
                            onChange={cambiar}
                            disabled={enviando}
                            aria-invalid={Boolean(errores.artistaId)}
                        >
                            <option value="">Selecciona un artista</option>

                            {artistas.map(artista => (
                                <option
                                    key={artista.id}
                                    value={artista.id}
                                >
                                    {artista.nombre}
                                </option>
                            ))}
                        </select>

                        {errores.artistaId && (
                            <span className="error-campo" role="alert">
                                {errores.artistaId}
                            </span>
                        )}

                    </label>

                    <label className="campo-formulario">
                        Género

                        <select
                            name="generoId"
                            value={datos.generoId}
                            onChange={cambiar}
                            disabled={enviando}
                            aria-invalid={Boolean(errores.generoId)}
                        >
                            <option value="">Selecciona un género</option>

                            {generos.map(genero => (
                                <option
                                    key={genero.id}
                                    value={genero.id}
                                >
                                    {genero.nombre}
                                </option>
                            ))}
                        </select>

                        {errores.generoId && (
                            <span className="error-campo" role="alert">
                                {errores.generoId}
                            </span>
                        )}

                    </label>

                    <CampoFormulario
                        etiqueta="URL de la portada (opcional)"
                        nombre="portada"
                        type="url"
                        value={datos.portada}
                        onChange={cambiar}
                        error={errores.portada}
                        disabled={enviando}
                    />

                    {artistas.length === 0 && (
                        <p className="mensaje">
                            Primero debes registrar un artista.
                        </p>
                    )}

                    {generos.length === 0 && (
                        <p className="mensaje">
                            Primero debes registrar un género.
                        </p>
                    )}

                    {errorApi && (
                        <p role="alert" className="mensaje mensaje-error">
                            {errorApi}
                        </p>
                    )}

                    <div className="acciones-formulario">

                        <button
                            type="submit"
                            disabled={
                                enviando ||
                                artistas.length === 0 ||
                                generos.length === 0
                            }
                        >
                            {enviando ? 'Guardando...' : 'Guardar'}
                        </button>

                        <button
                            type="button"
                            className="boton-secundario"
                            onClick={() => navigate('/cds')}
                            disabled={enviando}
                        >
                            Cancelar
                        </button>

                    </div>

                </form>

            </div>

        </section>
    )
}