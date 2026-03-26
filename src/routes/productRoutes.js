// const express = require("express");
// const router = express.Router();
// const { protect, admin } = require("../middleware/authMiddleware");
// const {
//   createProduct,
//   getProducts,
//   getProductById,
//   updateProduct,
//   deleteProduct
// } = require("../controllers/productController");
// const upload = require("../middleware/upload");

// router.get("/", getProducts);

// router.post("/", protect, admin, upload.single("image"), createProduct);

// router.get("/:id", getProductById);

// router.put("/:id", protect, admin, updateProduct);

// router.delete("/:id", protect, admin, deleteProduct);

// module.exports = router;











const express = require("express");
const router = express.Router();
const { protect, admin } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate"); // ✅ add this
const { productSchema } = require("../utils/validators"); // ✅ add this

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require("../controllers/productController");

const upload = require("../middleware/upload");

router.get("/", getProducts);

// ✅ VALIDATION ADDED HERE
router.post(
  "/",
  protect,
  admin,
  upload.single("image"),
  validate(productSchema),
  createProduct
);

router.get("/:id", getProductById);

// (optional but recommended)
router.put(
  "/:id",
  protect,
  admin,
  validate(productSchema),
  updateProduct
);

router.delete("/:id", protect, admin, deleteProduct);

module.exports = router;