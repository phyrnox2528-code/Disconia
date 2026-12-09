
const express = require('express');
const router = express.Router();
const controller = require('../controllers/artistsController');
const validate = require('../middlewares/validate');
const { authorize } = require('../middlewares/auth');
const { createArtistsSchema, updatedArtistsSchema } = require('../schemas/artistsSchema');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', validate(createArtistsSchema), controller.create);
router.patch('/:id', validate(updatedArtistsSchema), controller.update);
router.delete('/:id', authorize('admin'), controller.remove);

module.exports = router;
