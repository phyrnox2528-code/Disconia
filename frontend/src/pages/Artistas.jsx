
import { ListadoCatalogo, EdicionCatalogo } from './CatalogoSimple'

import {
    obtenerArtistas,
    obtenerArtista,
    crearArtista,
    actualizarArtista,
    eliminarArtista
} from '../services/artistsService'

// Columnas de la tabla de artistas
const columnas = [
    {
        clave: 'nombre',
        titulo: 'Nombre'
    },
    {
        clave: 'pais',
        titulo: 'País'
    },
    {
        clave: 'anioFormacion',
        titulo: 'Año de formación',
        render: artista => artista.anioFormacion ?? 'Sin especificar'
    }
]

// Campos del formulario
const campos = [
    {
        nombre: 'nombre',
        etiqueta: 'Nombre del artista',
        maxLength: 80
    },
    {
        nombre: 'pais',
        etiqueta: 'País',
        maxLength: 60
    },
    {
        nombre: 'anioFormacion',
        etiqueta: 'Año de formación',
        tipo: 'number',
        min: 1900,
        max: new Date().getFullYear(),
        step: 1
    }
]

// Valores iniciales
const valoresIniciales = {
    nombre: '',
    pais: '',
    anioFormacion: ''
}

// Validar los datos del artista
function validarArtista(datos) {
    const errores = {}

    const nombre = datos.nombre.trim()
    const pais = datos.pais.trim()

    if (nombre.length < 2 || nombre.length > 80) {
        errores.nombre = 'El nombre debe tener entre 2 y 80 caracteres.'
    }

    if (pais.length < 2 || pais.length > 60) {
        errores.pais = 'El país debe tener entre 2 y 60 caracteres.'
    }

    if (
        datos.anioFormacion !== '' &&
        datos.anioFormacion != null
    ) {
        const anio = Number(datos.anioFormacion)

        if (
            !Number.isInteger(anio) ||
            anio < 1900 ||
            anio > new Date().getFullYear()
        ) {
            errores.anioFormacion = 'Ingresa un año válido.'
        }
    }

    return errores
}

// Página principal de artistas
export default function Artistas() {
    return (
        <ListadoCatalogo
            titulo="Artistas"
            singular="artista"
            ruta="/artistas"
            columnas={columnas}
            obtenerTodos={obtenerArtistas}
            eliminar={eliminarArtista}
        />
    )
}

// Página para registrar y editar artistas
export function ArtistaFormulario() {
    return (
        <EdicionCatalogo
            singular="artista"
            ruta="/artistas"
            campos={campos}
            valoresIniciales={valoresIniciales}
            obtenerUno={obtenerArtista}
            crear={crearArtista}
            actualizar={actualizarArtista}
            validar={validarArtista}
        />
    )
}
