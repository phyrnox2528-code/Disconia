
import { solicitar } from './api'

// Adaptar los datos del CD
function adaptarCd(cd) {
    return {
        id: cd._id,
        titulo: cd.title,
        anio: cd.year,
        precio: cd.price,
        stock: cd.stock,
        portada: cd.cover || '',
        artista: cd.artist ? {
            id: cd.artist._id,
            nombre: cd.artist.name
        } : null,
        genero: cd.genre ? {
            id: cd.genre._id,
            nombre: cd.genre.name
        } : null
    }
}

// Adaptar los datos del formulario para la API
function prepararCd(datos) {
    return {
        title: datos.titulo,
        year: Number(datos.anio),
        price: Number(datos.precio),
        stock: Number(datos.stock),
        cover: datos.portada || '',
        artist: datos.artistaId,
        genre: datos.generoId
    }
}

// Obtener CDs con búsqueda, filtros y paginación
export async function obtenerCds(filtros = {}) {
    const params = new URLSearchParams()

    for (const [clave, valor] of Object.entries(filtros)) {
        if (valor !== '' && valor !== undefined && valor !== null) {
            params.set(clave, valor)
        }
    }

    const consulta = params.toString()
    const ruta = consulta ? `/cds?${consulta}` : '/cds'

    const datos = await solicitar(ruta)

    return {
        data: datos.data.map(adaptarCd),
        page: datos.page,
        limit: datos.limit,
        total: datos.total,
        totalPages: datos.totalPages
    }
}

// Obtener un CD por ID
export async function obtenerCd(id) {
    const datos = await solicitar(`/cds/${id}`)
    return adaptarCd(datos)
}

// Registrar un nuevo CD
export async function crearCd(datos) {
    const respuesta = await solicitar('/cds', {
        method: 'POST',
        body: JSON.stringify(prepararCd(datos))
    })

    return adaptarCd(respuesta)
}

// Actualizar un CD
export async function actualizarCd(id, datos) {
    const respuesta = await solicitar(`/cds/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(prepararCd(datos))
    })

    return adaptarCd(respuesta)
}

// Eliminar un CD
export async function eliminarCd(id) {
    return solicitar(`/cds/${id}`, {
        method: 'DELETE'
    })
}
