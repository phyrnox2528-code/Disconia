function authorize(...roles) {

    return (req, res, next) => {

        if (!req.user) {

            return res.status(401).json({
                message: 'Debes iniciar sesión'
            });
        }

        if (!roles.includes(req.user.role)) {

            return res.status(403).json({
                message: 'No tienes permisos para realizar esta acción'
            });
        }

        next();
    };
}

module.exports = authorize;