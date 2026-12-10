const express = require('express');

const controller = require(
    '../controllers/dashboardController'
);

const { auth: authenticate } = require(
    '../middlewares/auth'
);

const authorize = require(
    '../middlewares/roleMiddleware'
);

const router = express.Router();

router.get(
    '/',
    authenticate,
    authorize('admin', 'seller'),
    controller.getStats
);

module.exports = router;