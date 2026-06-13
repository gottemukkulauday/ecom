// ── Admin Routes ─────────────────────────────
// All routes require: protect + adminOnly middleware
//
// Products:
//   GET    /api/admin/products       - List all
//   POST   /api/admin/products       - Add product
//   PUT    /api/admin/products/:id   - Edit product
//   DELETE /api/admin/products/:id   - Delete product
//
// Orders:
//   GET    /api/admin/orders         - All orders
//   PUT    /api/admin/orders/:id     - Update status
//
// Users:
//   GET    /api/admin/users          - All users

const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");
const { protect, adminOnly } = require("../middleware/auth");

// Apply both middlewares to ALL admin routes
router.use(protect, adminOnly);

// ── PRODUCTS ─────────────────────────────────

// Get all products
router.get("/products", async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
});

// Add new product
router.post("/products", async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update product
router.put("/products/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete product
router.delete("/products/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── ORDERS ───────────────────────────────────

// Get all orders
router.get("/orders", async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});

// Update order status
router.put("/orders/:id", async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── USERS ────────────────────────────────────

// Get all users (without passwords)
router.get("/users", async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(users);
});

module.exports = router;

// ── COUPONS (Admin) ──────────────────────────
const Coupon = require("../models/Coupon");

router.get("/coupons", async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json(coupons);
});

router.post("/coupons", async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json(coupon);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put("/coupons/:id", async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(coupon);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete("/coupons/:id", async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ message: "Coupon deleted" });
  } catch (err) { res.status(400).json({ message: err.message }); }
});
