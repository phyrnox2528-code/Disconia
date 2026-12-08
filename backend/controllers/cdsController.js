
const CdsService = require('../services/cdsService');

const service = new CdsService();

// Obtener CDs con búsqueda, filtros y paginación
async function getAll(req, res) {
    const cds = await service.find(req.query);
    res.json(cds);
}

// Obtener un CD por ID
async function getById(req, res) {
    const cd = await service.findOne(req.params.id);
    res.json(cd);
}

// Crear un nuevo CD
async function create(req, res) {
    const cd = await service.create(req.body);
    res.status(201).json(cd);
}

// Actualizar un CD
async function update(req, res) {
    const cd = await service.update(req.params.id, req.body);
    res.json(cd);
}

// Eliminar un CD
async function remove(req, res) {
    const cd = await service.delete(req.params.id);
    res.json(cd);
}

module.exports = { getAll, getById, create, update, remove };
