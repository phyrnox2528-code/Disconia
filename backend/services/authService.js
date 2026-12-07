const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const httpError = require('../utils/httpError');
const User = require('../models/Users');

class AuthServices {

    // Genera el token JWT con el ID y el rol del usuario
    generateToken(user) {
        if (!process.env.JWT_SECRET) {
            throw new Error('Falta la variable JWT_SECRET en el archivo .env');
        }

        return jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
        );
    }

    // Datos del usuario que sí se pueden enviar al frontend (nunca la contraseña)
    publicUser(user) {
        return { id: user._id, name: user.name, email: user.email, role: user.role };
    }

    // Registrar un nuevo usuario
    async register(data) {
        const email = data.email.toLowerCase().trim();

        const exists = await User.findOne({ email });
        if (exists) throw httpError(409, 'Ya existe un usuario con ese correo');

        const password = await bcrypt.hash(data.password, 10); // la contraseña nunca se guarda en texto plano
        const user = await User.create({ name: data.name, email, password });

        return { token: this.generateToken(user), user: this.publicUser(user) };
    }

    // Iniciar sesión
    async login(data) {
        const email = data.email.toLowerCase().trim();

        // password tiene select:false en el modelo, aquí se pide explícitamente
        const user = await User.findOne({ email }).select('+password');
        const valid = user && await bcrypt.compare(data.password, user.password);

        // Mismo mensaje para correo o contraseña incorrectos
        if (!valid) throw httpError(401, 'Correo o contraseña incorrectos');

        return { token: this.generateToken(user), user: this.publicUser(user) };
    }
}

module.exports = AuthServices;
