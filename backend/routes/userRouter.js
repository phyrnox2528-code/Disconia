const express = require('express');

const controller = require('../controllers/userController');

const authenticate = require('../middlewares/auth');

const router = express.Router();

router.use(authenticate);

router.use((req, res, next) => {

    if (req.user?.role !== 'admin') {

        return res.status(403).json({
            message: 'No tienes permisos para administrar usuarios'
        });
    }

    next();
});

router.get('/', controller.getAll);

router.get('/:id', controller.getById);

router.post('/', controller.create);

router.patch('/:id', controller.update);

router.delete('/:id', controller.remove);

module.exports = router;