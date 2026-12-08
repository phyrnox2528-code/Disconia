
import { solicitar } from './api'

// Adaptar los datos del artista
function adaptarArtista(artista) {
    return {
        id: artista._id,
        nombre: artista.name,
        pais: artista.country,
        anioFormacion: artista.formedYear
    }
}

// Obtener todos los artistas
export async function obtenerArtistas() {
    const datos = await solicitar('/artists')
    return datos.map(adaptarArtista)
}

// Obtener un artista por ID
export async function obtenerArtista(id) {
    const datos = await solicitar(`/artists/${id}`)
    return adaptarArtista(datos)
}

// Registrar un artista
export async function crearArtista({ nombre, pais, anioFormacion }) {
    const datos = await solicitar('/artists', {
        method: 'POST',
        body: JSON.stringify({
            name: nombre,
            country: pais,
            formedYear: anioFormacion ? Number(anioFormacion) : undefined
        })
    })

    return adaptarArtista(datos)
}

// Actualizar un artista
export async function actualizarArtista(id, { nombre, pais, anioFormacion }) {
    const datos = await solicitar(`/artists/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
            name: nombre,
            country: pais,
            formedYear: anioFormacion ? Number(anioFormacion) : undefined
        })
    })

    return adaptarArtista(datos)
}

// Eliminar un artista
export async function eliminarArtista(id) {
    return solicitar(`/artists/${id}`, {
        method: 'DELETE'
    })
}
