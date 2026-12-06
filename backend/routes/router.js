const express = require('express');
const artistsRouter = require('./artistsRouter');

function routerAPI(app){
    const router = express.Router();
    app.use('/api/v1', router);

    // Ruta de prueba para saber que la API está viva
    router.get('/health', (req, res) => res.json({ status: 'Todo joya pa' }));

    // Rutas de artistas
    router.use('/artists', artistsRouter);
}

module.exports = routerAPI;
