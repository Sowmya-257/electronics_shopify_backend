const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  title: String,
  description: String,
  price: Number,
  stock: Number,
  category: String,
  brand: String,
  images: [String]
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);