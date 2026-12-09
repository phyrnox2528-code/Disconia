
// Validar los datos del formulario de CDs
export function validarCd(datos) {
    const errores = {}

    // Título
    if (!datos.titulo.trim() || datos.titulo.trim().length > 100) {
        errores.titulo = 'Ingresa un título de entre 1 y 100 caracteres.'
    }

    // Año de lanzamiento
    const anio = Number(datos.anio)

    if (
        !datos.anio ||
        !Number.isInteger(anio) ||
        anio < 1950 ||
        anio > new Date().getFullYear()
    ) {
        errores.anio = 'Ingresa un año válido.'
    }

    // Precio
    const precio = Number(datos.precio)

    if (!Number.isFinite(precio) || precio <= 0) {
        errores.precio = 'El precio debe ser mayor que cero.'
    }

    // Existencias
    const stock = Number(datos.stock)

    if (
        datos.stock === '' ||
        !Number.isInteger(stock) ||
        stock < 0
    ) {
        errores.stock = 'Ingresa una cantidad entera mayor o igual a cero.'
    }

    // Artista
    if (!datos.artistaId) {
        errores.artistaId = 'Selecciona un artista.'
    }

    // Género
    if (!datos.generoId) {
        errores.generoId = 'Selecciona un género.'
    }

    // Portada opcional
    if (datos.portada.trim()) {
        try {
            const url = new URL(datos.portada)

            if (!['http:', 'https:'].includes(url.protocol)) {
                errores.portada = 'Ingresa una URL válida.'
            }
        } catch {
            errores.portada = 'Ingresa una URL válida.'
        }
    }

    return errores
}
