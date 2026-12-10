import { solicitar } from './api'

// adapta los datos del usuario que manda la api
function adaptarUsuario(usuario) {
  return {
    id: usuario.id,
    nombre: usuario.name,
    correo: usuario.email,
    rol: usuario.role,
    role: usuario.role
  }
}

// adapta la respuesta de registro e inicio de sesión
function adaptarSesion(datos) {
  return { token: datos.token, usuario: adaptarUsuario(datos.user) }
}

// registra un usuario nuevo
export async function registrarUsuario({ nombre, correo, contrasena }) {
  const datos = await solicitar('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: nombre, email: correo, password: contrasena }),
  })
  return adaptarSesion(datos)
}

// inicia sesión con correo y contraseña
export async function iniciarSesion({ correo, contrasena }) {
  const datos = await solicitar('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: correo, password: contrasena }),
  })
  return adaptarSesion(datos)
}

// pide los datos del usuario que tiene la sesión activa
export async function obtenerPerfil() {
  return adaptarUsuario(await solicitar('/auth/me'))
}
