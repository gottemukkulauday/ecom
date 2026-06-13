// ── Order Schema ─────────────────────────────
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String },
    products: [
      {
        product:  { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name:     String,
        image:    String,
        price:    Number,
        quantity: Number,
      },
    ],
    totalPrice: { type: Number, required: true },
    discount:   { type: Number, default: 0 },   // coupon discount applied
    address: {
      street: String,
      city:   String,
      state:  String,
      zip:    String,
    },
    status: {
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
