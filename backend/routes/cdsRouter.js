
const express = require('express');
const router = express.Router();
const controller = require('../controllers/cdsController');
const validate = require('../middlewares/validate');
const { authorize } = require('../middlewares/auth');
const { createCdsSchema, updatedCdsSchema } = require('../schemas/cdsSchema');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', validate(createCdsSchema), controller.create);
router.patch('/:id', validate(updatedCdsSchema), controller.update);
router.delete('/:id', authorize('admin'), controller.remove);

module.exports = router;
