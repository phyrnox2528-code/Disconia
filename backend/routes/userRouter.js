const express = require('express');
const controller = require('../controllers/userController');
const { auth: authenticate } = require('../middlewares/auth');
const authorize = require('../middlewares/roleMiddleware');
const router = express.Router();

router.use(authenticate);

router.use(authorize('admin'));

router.get('/', controller.getAll);

router.get('/:id', controller.getById);

router.post('/', controller.create);

router.patch('/:id', controller.update);

router.delete('/:id', controller.remove);

module.exports = router;