const express = require('express');
const { auth } = require('../middlewares/auth');
const authRouter = require('./authRouter');
const artistsRouter = require('./artistsRouter');
const clientRoutes = require('./routes/clientRoutes');

function routerAPI(app){
    const router = express.Router();
    app.use('/api/v1', router);

    // Rutas públicas
    router.get('/health', (req, res) => res.json({ status: 'ok' }));
    router.use('/auth', authRouter);

    // Rutas privadas: sin token responden 401
    router.use('/artists', auth, artistsRouter);

    // Aquí se irán agregando (siempre con auth): genres, cds, customers, orders y dashboard
    app.use('/api/clients', clientRoutes);
}

module.exports = routerAPI;
