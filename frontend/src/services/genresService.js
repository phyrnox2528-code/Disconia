
import { solicitar } from './api'

// Adaptar los datos del género
function adaptarGenero(genero) {
    return {
        id: genero._id,
        nombre: genero.name,
        descripcion: genero.description
    }
}

// Obtener todos los géneros
export async function obtenerGeneros() {
    const datos = await solicitar('/genres')
    return datos.map(adaptarGenero)
}

// Obtener un género por ID
export async function obtenerGenero(id) {
    const datos = await solicitar(`/genres/${id}`)
    return adaptarGenero(datos)
}

// Registrar un género
export async function crearGenero({ nombre, descripcion }) {
    const datos = await solicitar('/genres', {
        method: 'POST',
        body: JSON.stringify({
            name: nombre,
            description: descripcion
        })
    })

    return adaptarGenero(datos)
}

// Actualizar un género
export async function actualizarGenero(id, { nombre, descripcion }) {
    const datos = await solicitar(`/genres/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
            name: nombre,
            description: descripcion
        })
    })

    return adaptarGenero(datos)
}

// Eliminar un género
export async function eliminarGenero(id) {
    return solicitar(`/genres/${id}`, {
        method: 'DELETE'
    })
}
