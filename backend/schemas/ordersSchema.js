const Joi = require('joi');

const id = Joi.string().hex().length(24);

const item = Joi.object({
  cd: id.required(),
  quantity: Joi.number().integer().min(1).required(),
});

// El usuario sale del token y el total lo calcula la API
const createOrdersSchema = Joi.object({
  customer: id.required(),
  items: Joi.array().items(item).min(1).required(),
  paymentMethod: Joi.string().valid('cash', 'card', 'transfer'),
});

// Solo se puede cambiar el estado de la venta
const updatedOrdersSchema = Joi.object({
  status: Joi.string().valid('pending', 'delivered', 'cancelled').required(),
});

module.exports = { createOrdersSchema, updatedOrdersSchema };
