const Joi = require("joi");

exports.productSchema = Joi.object({
  title: Joi.string().required(),
  price: Joi.number().required(),
  stock: Joi.number().required(),
  category: Joi.string().required(),
  brand: Joi.string().required()
});