const express = require('express');
const router = express.Router();
const controller = require('../controllers/authController');
const validate = require('../middlewares/validate');
const { auth } = require('../middlewares/auth');
const { registerSchema, loginSchema } = require('../schemas/authSchema');

router.post('/register', validate(registerSchema), controller.register);
router.post('/login', validate(loginSchema), controller.login);
router.get('/me', auth, controller.me);

module.exports = router;
