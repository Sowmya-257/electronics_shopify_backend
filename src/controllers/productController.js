const Product = require("../models/Product");
const cloudinary = require("../config/cloudinary");



exports.createProduct = async (req, res) => {
  try {
    let imageUrl = "";

    if (req.file) {
      const result = await cloudinary.uploader.upload_stream(
        { folder: "products" },
        async (error, result) => {
          if (error) throw error;

          const product = await Product.create({
            ...req.body,
            images: [result.secure_url]
          });

          res.json(product);
        }
      );

      result.end(req.file.buffer);
    } else {
      const product = await Product.create(req.body);
      res.json(product);
    }

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProducts = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = 5;
  const skip = (page - 1) * limit;

  const keyword = req.query.search
    ? { title: { $regex: req.query.search, $options: "i" } }
    : {};

  const category = req.query.category
    ? { category: req.query.category }
    : {};

  const products = await Product.find({ ...keyword, ...category })
    .skip(skip)
    .limit(limit);

  const total = await Product.countDocuments({ ...keyword, ...category });

  res.json({
    products,
    page,
    pages: Math.ceil(total / limit)
  });
};


exports.getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });

  res.json(product);
};

exports.updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });

  Object.assign(product, req.body);
  const updated = await product.save();

  res.json(updated);
};

exports.deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });

  await product.deleteOne();
  res.json({ message: "Product deleted" });
};