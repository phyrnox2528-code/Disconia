const authService = require('../services/authService');

const service = new authService();

// Registrar un usuario nuevo
async function register(req, res) {
    const result = await service.register(req.body);
    res.status(201).json(result);
}

// Iniciar sesión
async function login(req, res) {
    const result = await service.login(req.body);
    res.json(result);
}

// Datos del usuario con sesión activa (lo pone el middleware auth)
async function me(req, res) {
    res.json(service.publicUser(req.user));
}

module.exports = { register, login, me };
