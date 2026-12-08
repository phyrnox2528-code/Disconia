const ClientService = require('../services/clientService');

const service = new ClientService();

function getClientData(body) {
    const data = {};

    const fields = [
        'name',
        'email',
        'phone',
        'address'
    ];

    for (const field of fields) {
        if (body[field] !== undefined) {
            data[field] = body[field];
        }
    }

    return data;
}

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

        const search = String(
            req.query.search || ''
        ).trim().slice(0, 100);

        const page = Number(req.query.page ?? 1);

        const limit = Number(req.query.limit ?? 10);

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {

            return res.status(400).json({
                message: 'Parámetros de paginación inválidos'
            });
        }

        const clients = await service.find(
            search,
            page,
            limit
        );

        res.json(clients);

    } catch (error) {

        handleError(res, error);
    }
}

async function getById(req, res) {

    try {

        const client = await service.findOne(
            req.params.id
        );

        if (!client) {
            return res.status(404).json({
                message: 'Cliente no encontrado'
            });
        }

        res.json(client);

    } catch (error) {
        handleError(res, error);
    }
}

async function create(req, res) {

    try {

        const client = await service.create(
            getClientData(req.body)
        );

        res.status(201).json(client);

    } catch (error) {
        handleError(res, error);
    }
}

async function update(req, res) {

    try {

        const client = await service.update(
            req.params.id,
            getClientData(req.body)
        );

        if (!client) {
            return res.status(404).json({
                message: 'Cliente no encontrado'
            });
        }

        res.json(client);

    } catch (error) {
        handleError(res, error);
    }
}

async function remove(req, res) {

    try {

        const client = await service.delete(
            req.params.id
        );

        if (!client) {
            return res.status(404).json({
                message: 'Cliente no encontrado'
            });
        }

        res.json({
            message: 'Cliente eliminado correctamente'
        });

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