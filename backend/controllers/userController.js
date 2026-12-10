const UserService = require('../services/userService');

const service = new UserService();

function handleError(res, error) {

    if (error.status) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            message: 'El correo electrónico ya está registrado'
        });
    }

    if (
        error.name === 'ValidationError' ||
        error.name === 'CastError'
    ) {
        return res.status(400).json({
            message: error.message
        });
    }

    return res.status(500).json({
        message: 'Error interno del servidor'
    });
}

async function getAll(req, res) {

    try {
        res.json(await service.find());
    } catch (error) {
        handleError(res, error);
    }
}

async function getById(req, res) {

    try {
        res.json(
            await service.findOne(req.params.id)
        );
    } catch (error) {
        handleError(res, error);
    }
}

async function create(req, res) {

    try {

        const user = await service.create(req.body);

        res.status(201).json(user);

    } catch (error) {
        handleError(res, error);
    }
}

async function update(req, res) {

    try {

        const user = await service.update(
            req.params.id,
            req.body,
            req.user._id || req.user.id
        );

        res.json(user);

    } catch (error) {
        handleError(res, error);
    }
}

async function remove(req, res) {

    try {

        const result = await service.delete(
            req.params.id,
            req.user._id || req.user.id
        );

        res.json(result);

    } catch (error) {
        handleError(res, error);
    }
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};