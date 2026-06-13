// ── Coupon Routes ────────────────────────────
// POST /api/coupons/apply  - Validate and apply a coupon code

const express = require("express");
const router = express.Router();
const Coupon = require("../models/Coupon");
const { protect } = require("../middleware/auth");

// Apply coupon code — returns discount amount
router.post("/apply", protect, async (req, res) => {
  const { code, orderTotal } = req.body;

  try {
    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      return res.status(404).json({ message: "Invalid or expired coupon code" });
    }

    // Check expiry
    if (coupon.expiresAt && new Date() > coupon.expiresAt) {
      return res.status(400).json({ message: "This coupon has expired" });
    }

    // Check minimum order value
    if (orderTotal < coupon.minOrder) {
      return res.status(400).json({
        message: `Minimum order of ₹${coupon.minOrder} required for this coupon`,
      });
    }

    // Calculate discount
    let discount = Math.round((orderTotal * coupon.discountPercent) / 100);
    discount = Math.min(discount, coupon.maxDiscount); // cap at maxDiscount

    res.json({
      valid: true,
      discount,
      discountPercent: coupon.discountPercent,
      message: `🎉 ${coupon.discountPercent}% off applied! You save ₹${discount}`,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
