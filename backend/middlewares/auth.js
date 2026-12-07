const jwt = require('jsonwebtoken');
const httpError = require('../utils/httpError');
const User = require('../models/Users');

// Verifica el token JWT y deja al usuario en req.user
async function auth(req, res, next){
    const [tipo, token] = (req.headers.authorization || '').split(' ');

    if (tipo !== 'Bearer' || !token) {
        return next(httpError(401, 'Debes iniciar sesión'));
    }

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return next(httpError(401, 'La sesión no es válida o ya expiró'));
    }

    const user = await User.findById(payload.id);
    if (!user) return next(httpError(401, 'El usuario de esta sesión ya no existe'));

    req.user = user;
    next();
}

// Permite el paso solo a ciertos roles (se usa después de auth)
function authorize(...roles){
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(httpError(403, 'No tienes permiso para realizar esta acción'));
        }
        next();
    }
}

module.exports = { auth, authorize };
