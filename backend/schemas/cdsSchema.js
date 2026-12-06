const Joi = require('joi');

const title = Joi.string().min(1).max(100);
const year = Joi.number().integer().min(1950).max(new Date().getFullYear());
const price = Joi.number().positive();
const stock = Joi.number().integer().min(0);
const cover = Joi.string().uri().allow('');
const id = Joi.string().hex().length(24); // ObjectId de MongoDB

const createCdsSchema = Joi.object({
  title: title.required(),
  year: year.required(),
  price: price.required(),
  stock: stock.required(),
  cover,
  artist: id.required(),
  genre: id.required(),
});

const updatedCdsSchema = Joi.object({
  title,
  year,
  price,
  stock,
  cover,
  artist: id,
  genre: id,
}).min(1);

module.exports = { createCdsSchema, updatedCdsSchema };
