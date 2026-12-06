const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'

// lee el token guardado para mandarlo en las peticiones protegidas
function leerToken() {
  try { return localStorage.getItem('disconia-token') }
  catch { return null }
}

// pide información a la api y devuelve el mensaje de error que mande el backend
export async function solicitar(ruta, opciones = {}) {
  const token = leerToken()
  const cabeceras = { 'Content-Type': 'application/json', ...opciones.headers }
  if (token) cabeceras.Authorization = `Bearer ${token}`

  let respuesta
  try {
    respuesta = await fetch(`${URL_API}${ruta}`, { ...opciones, headers: cabeceras })
  } catch {
    throw new Error('No se pudo conectar con el servidor. Revisa que la API esté encendida.')
  }

  // intenta leer el JSON (un DELETE o un error pueden venir sin cuerpo)
  const datos = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    const error = new Error(datos?.message || `No se pudo consultar la API (error ${respuesta.status}).`)
    error.status = respuesta.status
    throw error
  }
  return datos
}
