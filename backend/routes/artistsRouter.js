const express = require('express');
const router = express.Router();
const controller = require('../controllers/artistsController');
const validate = require('../middlewares/validate');
const { createArtistsSchema, updatedArtistsSchema } = require('../schemas/artistsSchema');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', validate(createArtistsSchema), controller.create);
router.patch('/:id', validate(updatedArtistsSchema), controller.update);
router.delete('/:id', controller.remove);

module.exports = router;