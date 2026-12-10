const express = require('express');
const controller = require('../controllers/clientController');
const { auth: authenticate } = require('../middlewares/auth');
const authorize = require('../middlewares/roleMiddleware');
const router = express.Router();

router.use(authenticate);

router.use(authorize('admin', 'seller'));

router.get('/', controller.getAll);

router.get('/:id', controller.getById);

router.post('/', controller.create);

router.patch('/:id', controller.update);

router.delete(
    '/:id',
    authorize('admin'),
    controller.remove
);

module.exports = router;