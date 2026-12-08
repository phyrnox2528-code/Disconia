
const genresService = require('../services/genresService');

const service = new genresService();

// Obtener todos los géneros
async function getAll(req, res) {
    const genres = await service.find();
    res.json(genres);
}

// Obtener un género por ID
async function getById(req, res) {
    const genre = await service.findOne(req.params.id);
    res.json(genre);
}

// Crear un nuevo género
async function create(req, res) {
    const genre = await service.create(req.body);
    res.status(201).json(genre);
}

// Actualizar un género
async function update(req, res) {
    const genre = await service.update(req.params.id, req.body);
    res.json(genre);
}

// Eliminar un género
async function remove(req, res) {
    const genre = await service.delete(req.params.id);
    res.json(genre);
}

module.exports = { getAll, getById, create, update, remove };
