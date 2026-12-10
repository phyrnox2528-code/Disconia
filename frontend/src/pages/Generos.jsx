
import { ListadoCatalogo } from './CatalogoSimple'

import {
    obtenerGeneros,
    obtenerGenero,
    crearGenero,
    actualizarGenero,
    eliminarGenero
} from '../services/genresService'

// Columnas de la tabla
const columnas = [
    {
        clave: 'nombre',
        titulo: 'Nombre'
    },
    {
        clave: 'descripcion',
        titulo: 'Descripción',
        render: genero => genero.descripcion || 'Sin descripción'
    }
]

// Campos del formulario
const campos = [
    {
        nombre: 'nombre',
        etiqueta: 'Nombre del género',
        maxLength: 50
    },
    {
        nombre: 'descripcion',
        etiqueta: 'Descripción',
        maxLength: 200
    }
]

// Valores iniciales
const valoresIniciales = {
    nombre: '',
    descripcion: ''
}

// Validar los datos del género
function validarGenero(datos) {
    const errores = {}

    const nombre = datos.nombre.trim()
    const descripcion = datos.descripcion || ''

    if (nombre.length < 2 || nombre.length > 50) {
        errores.nombre = 'El nombre debe tener entre 2 y 50 caracteres.'
    }

    if (descripcion.length > 200) {
        errores.descripcion = 'La descripción no debe superar los 200 caracteres.'
    }

    return errores
}

// Configuración del formulario
const formulario = {
    campos,
    valoresIniciales,
    obtenerUno: obtenerGenero,
    crear: crearGenero,
    actualizar: actualizarGenero,
    validar: validarGenero
}

// Página principal de géneros
export default function Generos({
    mostrarFormulario = false
}) {
    return (
        <ListadoCatalogo
            titulo="Géneros"
            singular="género"
            ruta="/generos"
            columnas={columnas}
            obtenerTodos={obtenerGeneros}
            eliminar={eliminarGenero}
            formulario={formulario}
            mostrarFormulario={mostrarFormulario}
        />
    )
}

// Abrir el formulario encima de la tabla
export function GeneroFormulario() {
    return <Generos mostrarFormulario={true} />
}
