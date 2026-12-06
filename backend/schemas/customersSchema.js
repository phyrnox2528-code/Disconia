const Joi = require('joi');

const name = Joi.string().min(3).max(80);
const email = Joi.string().email();
const phone = Joi.string().pattern(/^[0-9+\-\s()]{7,20}$/).message('El teléfono no es válido').allow('');
const address = Joi.string().max(150).allow('');
const notes = Joi.string().max(300).allow('');

const createCustomersSchema = Joi.object({
  name: name.required(),
  email: email.required(),
  phone,
  address,
  notes,
});

const updatedCustomersSchema = Joi.object({
  name,
  email,
  phone,
  address,
  notes,
}).min(1);

module.exports = { createCustomersSchema, updatedCustomersSchema };
