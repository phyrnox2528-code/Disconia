// revisa que el correo tenga un formato válido
export function correoValido(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
}

// valida el formulario de inicio de sesión y devuelve los errores por campo
export function validarLogin({ correo, contrasena }) {
  const errores = {}
  if (!correo.trim()) errores.correo = 'El correo es obligatorio'
  else if (!correoValido(correo)) errores.correo = 'Escribe un correo válido'
  if (!contrasena) errores.contrasena = 'La contraseña es obligatoria'
  return errores
}

// valida el formulario de registro y devuelve los errores por campo
export function validarRegistro({ nombre, correo, contrasena, confirmacion }) {
  const errores = {}
  if (nombre.trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres'
  if (!correo.trim()) errores.correo = 'El correo es obligatorio'
  else if (!correoValido(correo)) errores.correo = 'Escribe un correo válido'
  if (contrasena.length < 8) errores.contrasena = 'La contraseña debe tener al menos 8 caracteres'
  if (confirmacion !== contrasena) errores.confirmacion = 'Las contraseñas no coinciden'
  return errores
}
