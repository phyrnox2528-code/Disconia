// Ruta que no existe (siempre responde JSON)
function notFound(req, res){
    res.status(404).json({ message: `Ruta ${req.originalUrl} no encontrada` });
}

// Manejo centralizado de errores: 400, 404, 409 y 500, siempre en JSON
function errorHandler(err, req, res, next){
    console.log(err.message);

    let status = err.status || 500;
    let message = err.message || 'Error interno del servidor';

    // ID con formato inválido (ej. /cds/abc)
    if (err.name === 'CastError') {
        status = 400;
        message = `El valor '${err.value}' no es un ID válido`;
    }

    // Falla la validación del modelo de Mongoose
    if (err.name === 'ValidationError') {
        status = 400;
        message = Object.values(err.errors).map((e) => e.message).join(', ');
    }

    // Valor duplicado en un campo único (correo, nombre de artista, etc.)
    if (err.code === 11000) {
        status = 409;
        const campo = Object.keys(err.keyValue || {})[0] || 'campo';
        message = `Ya existe un registro con ese ${campo}`;
    }

    // JSON mal formado en el body
    if (err.type === 'entity.parse.failed') {
        status = 400;
        message = 'El body no es un JSON válido';
    }

    // No mostramos detalles internos en los errores 500
    if (status === 500) message = 'Error interno del servidor';

    res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };
