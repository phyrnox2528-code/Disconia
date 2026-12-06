const artistsService = require('../services/artistsService');

const service = new artistsService();

// Obtener todos los artistas
async function getAll(req, res) {
    const artists = await service.find();
    res.json(artists);
}

// Obtener un artista por ID
async function getById(req, res) {
    const artist = await service.findOne(req.params.id);
    res.json(artist);
}

// Crear un nuevo artista
async function create(req, res) {
    const artist = await service.create(req.body);
    res.status(201).json(artist);
}

// Actualizar un artista
async function update(req, res) {
    const artist = await service.update(req.params.id, req.body);
    res.json(artist);
}

// Borrar un artista
async function remove(req, res) {
    const artist = await service.delete(req.params.id);
    res.json(artist);
}

module.exports = { getAll, getById, create, update, remove };