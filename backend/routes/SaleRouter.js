const express = require('express');

const controller = require(
    '../controllers/saleController'
);

const router = express.Router();

router.get('/', controller.getAll);

router.get('/:id', controller.getById);

router.post('/', controller.create);

router.patch('/:id', controller.update);

router.delete('/:id', controller.remove);

router.patch('/:id/status', controller.changeStatus);

module.exports = router;