const Joi = require('joi');

const name = Joi.string().min(2).max(50);
const description = Joi.string().max(200).allow('');

const createGenresSchema = Joi.object({
  name: name.required(),
  description,
});

const updatedGenresSchema = Joi.object({
  name,
  description,
}).min(1);

module.exports = { createGenresSchema, updatedGenresSchema };
