const Joi = require('joi');

const name = Joi.string().min(2).max(80);
const country = Joi.string().min(2).max(60);
const formedYear = Joi.number().integer().min(1900).max(new Date().getFullYear());

const createArtistsSchema = Joi.object({
  name: name.required(),
  country: country.required(),
  formedYear,
});

const updatedArtistsSchema = Joi.object({
  name,
  country,
  formedYear,
}).min(1);

module.exports = { createArtistsSchema, updatedArtistsSchema };
