const express = require("express");
const router = express.Router();
const { protect, admin } = require("../middleware/authMiddleware");
const {
  placeOrder,
  getMyOrders,
  getAllOrders,
  paymentSuccess,
  updateOrderStatus
} = require("../controllers/orderController");

router.post("/", protect, placeOrder);
router.get("/my-orders", protect, getMyOrders);
router.get("/all-orders", protect, admin, getAllOrders);
router.post("/pay", protect, paymentSuccess);
router.put("/:id/status", protect, admin, updateOrderStatus);

module.exports = router;