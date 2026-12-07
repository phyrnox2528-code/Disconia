const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'
const CLAVE_TOKEN = 'disconia-token'

// lee el token guardado para mandarlo en las peticiones protegidas
export function leerToken() {
  try { return localStorage.getItem(CLAVE_TOKEN) }
  catch { return null }
}

// guarda el token para que la sesión siga al recargar la página
export function guardarToken(token) {
  try { localStorage.setItem(CLAVE_TOKEN, token) }
  catch { /* si el navegador no deja guardar, la sesión dura solo mientras la página está abierta */ }
}

// borra el token al cerrar sesión
export function borrarToken() {
  try { localStorage.removeItem(CLAVE_TOKEN) }
  catch { /* sin acción */ }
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
    // si la sesión expiró, se avisa para cerrar sesión en la interfaz
    if (respuesta.status === 401 && token) {
      borrarToken()
      window.dispatchEvent(new Event('disconia:sesion-expirada'))
    }
    const error = new Error(datos?.message || `No se pudo consultar la API (error ${respuesta.status}).`)
    error.status = respuesta.status
    throw error
  }
  return datos
}
