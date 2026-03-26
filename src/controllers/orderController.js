const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");


exports.placeOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.json({ message: "Cart is empty" });
    }

    let total = 0;
    const orderItems = [];

    for (let item of cart.items) {
      const product = await Product.findById(item.product._id).session(session);

      if (product.stock < item.quantity) {
        await session.abortTransaction();
        session.endSession();
        return res.json({ message: `Not enough stock for ${product.title}` });
      }

      product.stock -= item.quantity;
      await product.save({ session });

      total += product.price * item.quantity;

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price
      });
    }

    const order = await Order.create([{
      user: req.user._id,
      items: orderItems,
      totalAmount: total
    }], { session });

    await Cart.findOneAndDelete({ user: req.user._id }).session(session);

    await session.commitTransaction();
    session.endSession();

    return res.json(order[0]);

  } catch (err) {
    await session.abortTransaction();
    session.endSession();

    return res.json({ message: err.message });
  }
};


exports.getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).populate("items.product");
  res.json(orders);
};

exports.getAllOrders = async (req, res) => {
  const orders = await Order.find().populate("user").populate("items.product");
  res.json(orders);
};

exports.paymentSuccess = async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId);
  if (!order) return res.json({ message: "Order not found" });

  order.paymentStatus = "paid";
  order.status = "confirmed";

  await order.save();

  res.json({ message: "Payment successful", order });
};

exports.updateOrderStatus = async (req, res) => {
  const { status } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) return res.json({ message: "Order not found" });

  order.status = status;
  await order.save();

  res.json(order);
};