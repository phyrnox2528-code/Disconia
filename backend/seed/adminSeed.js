const User = require('../models/Users');
const UserService = require('../services/userService');

const service = new UserService();

async function seedAdmin() {

    const name = process.env.ADMIN_NAME || 'Administrador';
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {

        console.log(
            'No se configuraron las variables del administrador'
        );

        return;
    }

    const existing = await User.findOne({
        email: email.trim().toLowerCase()
    });

    if (existing) {

        if (existing.role !== 'admin') {
            throw new Error(
                'El correo configurado pertenece a un usuario no administrador'
            );
        }

        console.log('El administrador ya existe');

        return;
    }

    await service.create({
        name,
        email,
        password,
        role: 'admin'
    });

    console.log('Administrador creado correctamente');
}

module.exports = seedAdmin;