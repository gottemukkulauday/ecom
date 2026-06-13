// ── Cart Routes ──────────────────────────────
// GET    /api/cart        - Get user's cart
// POST   /api/cart        - Add item to cart
// PUT    /api/cart/:id    - Update item quantity
// DELETE /api/cart/:id    - Remove item from cart

const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect } = require("../middleware/auth");

// Get cart (populated with product details)
router.get("/", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("cart.product");
    res.json(user.cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add product to cart
router.post("/", protect, async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  try {
    const user = await User.findById(req.user._id);

    // Check if product already in cart
    const existing = user.cart.find(
      (item) => item.product.toString() === productId
    );

    if (existing) {
      // Just increase quantity
      existing.quantity += quantity;
    } else {
      // Add new item
      user.cart.push({ product: productId, quantity });
    }

    await user.save();
    const updated = await User.findById(req.user._id).populate("cart.product");
    res.json(updated.cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update quantity of cart item
router.put("/:productId", protect, async (req, res) => {
  const { quantity } = req.body;

  try {
    const user = await User.findById(req.user._id);
    const item = user.cart.find(
      (i) => i.product.toString() === req.params.productId
    );

    if (item) item.quantity = quantity;

    await user.save();
    const updated = await User.findById(req.user._id).populate("cart.product");
    res.json(updated.cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Remove item from cart
router.delete("/:productId", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter(
      (i) => i.product.toString() !== req.params.productId
    );

    await user.save();
    const updated = await User.findById(req.user._id).populate("cart.product");
    res.json(updated.cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
