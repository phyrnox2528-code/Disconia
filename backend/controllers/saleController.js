const SaleService = require('../services/salesService');

const service = new SaleService();

function handleError(res, error) {

    if (error.status) {

        return res.status(error.status).json({
            message: error.message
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

        const sale = await service.create(req.body);

        res.status(201).json(sale);

    } catch (error) {

        handleError(res, error);
    }
}

async function update(req, res) {

    try {

        const sale = await service.update(
            req.params.id,
            req.body
        );

        res.json(sale);

    } catch (error) {

        handleError(res, error);
    }
}

async function remove(req, res) {

    try {

        await service.delete(req.params.id);

        res.json({
            message: 'Venta eliminada correctamente'
        });

    } catch (error) {

        handleError(res, error);
    }
}

async function changeStatus(req, res) {

    try {

        const sale = await service.changeStatus(
            req.params.id,
            req.body.status
        );

        res.json(sale);

    } catch (error) {

        handleError(res, error);
    }
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove,
    changeStatus
};