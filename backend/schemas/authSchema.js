const Joi = require('joi');

const name = Joi.string().min(3).max(60);
const email = Joi.string().email();
const password = Joi.string().min(8).max(64);

const registerSchema = Joi.object({
  name: name.required(),
  email: email.required(),
  password: password.required(),
});

const loginSchema = Joi.object({
  email: email.required(),
  password: Joi.string().required(),
});

module.exports = { registerSchema, loginSchema };
