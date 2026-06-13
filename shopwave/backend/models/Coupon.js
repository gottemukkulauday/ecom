// ── Coupon Schema ────────────────────────────
const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    discountPercent: { type: Number, required: true },   // e.g. 10 = 10% off
    maxDiscount: { type: Number, default: 500 },         // cap discount at ₹500
    minOrder: { type: Number, default: 0 },              // minimum order value
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Coupon", couponSchema);
