const User = require('../models/Users');
const bcrypt = require('bcryptjs');
const HttpError = require('../utils/httpError');

class UserService {

    publicUser(user) {
        return {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        };
    }

    async find() {

        const users = await User.find()
            .select('-password')
            .sort({ createdAt: -1 });

        return users.map(user => this.publicUser(user));
    }

    async findOne(id) {

        const user = await User.findById(id)
            .select('-password');

        if (!user) {
            throw new HttpError(
                404,
                'Usuario no encontrado'
            );
        }

        return this.publicUser(user);
    }

    async create(data) {

        const { name, email, password, role } = data;

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            typeof email !== 'string' ||
            !email.trim() ||
            typeof password !== 'string'
        ) {
            throw new HttpError(
                400,
                'Completa los campos obligatorios'
            );
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            throw new HttpError(
                400,
                'La contraseña debe tener al menos 8 caracteres y máximo 72 bytes'
            );
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existing = await User.findOne({
            email: normalizedEmail
        });

        if (existing) {
            throw new HttpError(
                409,
                'El correo electrónico ya está registrado'
            );
        }

        if (!['admin', 'seller'].includes(role)) {
            throw new HttpError(400, 'Rol inválido');
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        const user = await User.create({

            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role
        });

        return await this.findOne(user._id);
    }

    async update(id, data, currentUserId) {

        const user = await this.findOne(id);

        const changes = {};

        if (data.name !== undefined) {

            if (
                typeof data.name !== 'string' ||
                !data.name.trim()
            ) {
                throw new HttpError(400, 'Nombre inválido');
            }

            changes.name = data.name.trim();
        }

        if (data.email !== undefined) {

            if (
                typeof data.email !== 'string' ||
                !data.email.trim()
            ) {
                throw new HttpError(400, 'Correo inválido');
            }

            changes.email = data.email.trim().toLowerCase();

            const existing = await User.findOne({
                email: changes.email,
                _id: { $ne: id }
            });

            if (existing) {
                throw new HttpError(
                    409,
                    'El correo electrónico ya está registrado'
                );
            }
        }

        if (data.role !== undefined) {

            if (!['admin', 'seller'].includes(data.role)) {
                throw new HttpError(400, 'Rol inválido');
            }

            if (
                String(id) === String(currentUserId) &&
                data.role !== user.role
            ) {
                throw new HttpError(
                    409,
                    'No puedes modificar tu propio rol'
                );
            }

            changes.role = data.role;
        }

        if (data.password !== undefined) {

            if (
                typeof data.password !== 'string' ||
                data.password.length < 8 ||
                Buffer.byteLength(data.password, 'utf8') > 72
            ) {
                throw new HttpError(
                    400,
                    'Contraseña inválida'
                );
            }

            changes.password = await bcrypt.hash(
                data.password,
                12
            );
        }

        const updated = await User.findByIdAndUpdate(
            id,
            { $set: changes },
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!updated) {
            throw new HttpError(404, 'Usuario no encontrado');
        }

        return this.publicUser(updated);
    }

    async delete(id, currentUserId) {

        if (String(id) === String(currentUserId)) {
            throw new HttpError(
                409,
                'No puedes eliminar tu propia cuenta'
            );
        }

        const user = await User.findByIdAndDelete(id);

        if (!user) {
            throw new HttpError(
                404,
                'Usuario no encontrado'
            );
        }

        return {
            message: 'Usuario eliminado correctamente'
        };
    }
}

module.exports = UserService;