
const express = require('express');
const { auth } = require('../middlewares/auth');
const authRouter = require('./authRouter');
const artistsRouter = require('./artistsRouter');
const genresRouter = require('./genresRouter');
const cdsRouter = require('./cdsRouter');
const clientRouter = require('./clientRouter');
const saleRoutes = require('./SaleRouter');
const userRouter = require('./userRouter');
const dashboardRouter = require('./dashboardRouter');

function routerAPI(app){
    const router = express.Router();
    app.use('/api/v1', router);

    // Rutas públicas
    router.get('/health', (req, res) => res.json({ status: 'ok' }));
    router.use('/auth', authRouter);

    // Rutas privadas: sin token responden 401
    router.use('/artists', auth, artistsRouter);

    router.use('/genres', auth, genresRouter);
    router.use('/cds', auth, cdsRouter);
    router.use('/clients', clientRouter);
    router.use('/sales', saleRoutes);
    router.use('/users', userRouter);
    router.use('/dashboard', dashboardRouter);
}

module.exports = routerAPI;
