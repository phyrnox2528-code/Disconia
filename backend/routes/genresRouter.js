
const express = require('express');
const router = express.Router();
const controller = require('../controllers/genresController');
const validate = require('../middlewares/validate');
const { authorize } = require('../middlewares/auth');
const { createGenresSchema, updatedGenresSchema } = require('../schemas/genresSchema');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', validate(createGenresSchema), controller.create);
router.patch('/:id', validate(updatedGenresSchema), controller.update);
router.delete('/:id', authorize('admin'), controller.remove);

module.exports = router;
