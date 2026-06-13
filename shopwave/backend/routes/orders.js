// ── Order Routes ─────────────────────────────
// POST /api/orders              - Place new order
// GET  /api/orders/mine         - Get logged-in user's orders
// GET  /api/orders/:id/invoice  - Download PDF invoice

const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

// ── Place an order ───────────────────────────
router.post("/", protect, async (req, res) => {
  const { products, totalPrice, address, discount = 0 } = req.body;

  try {
    const order = await Order.create({
      user: req.user._id,
      userName: req.user.name,
      products,
      totalPrice,
      discount,
      address,
    });

    // Clear user's cart
    await User.findByIdAndUpdate(req.user._id, { cart: [] });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Get logged-in user's orders ──────────────
router.get("/mine", protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PDF Invoice ──────────────────────────────
router.get("/:id/invoice", protect, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!order) return res.status(404).json({ message: "Order not found" });

    const PDFDocument = require("pdfkit");
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice-${String(order._id).slice(-8).toUpperCase()}.pdf`
    );
    doc.pipe(res);

    const fmt = (p) =>
      new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(p);

    // Header
    doc.fontSize(24).fillColor("#f97316").text("ShopWave", { align: "center" });
    doc.fontSize(12).fillColor("#6b7280").text("Order Invoice", { align: "center" });
    doc.moveDown();

    // Divider
    doc.moveTo(50, doc.y).lineTo(560, doc.y).strokeColor("#e5e7eb").stroke();
    doc.moveDown();

    // Order Info
    doc.fontSize(11).fillColor("#111827");
    doc.text(`Order ID: #${String(order._id).slice(-10).toUpperCase()}`);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString("en-IN")}`);
    doc.text(`Status: ${order.status}`);
    doc.moveDown();

    // Delivery Address
    doc.fontSize(12).fillColor("#f97316").text("Delivery Address");
    doc.fontSize(10).fillColor("#374151");
    doc.text(`${order.address.street}`);
    doc.text(`${order.address.city}, ${order.address.state} - ${order.address.zip}`);
    doc.moveDown();

    // Products
    doc.fontSize(12).fillColor("#f97316").text("Items Ordered");
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor("#111827");
    order.products.forEach((item) => {
      const lineTotal = fmt(item.price * item.quantity);
      doc.text(
        `• ${item.name}   x${item.quantity}   ${fmt(item.price)} each   →   ${lineTotal}`,
        { indent: 20 }
      );
    });

    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(560, doc.y).strokeColor("#e5e7eb").stroke();
    doc.moveDown();

    // Totals
    if (order.discount > 0) {
      doc.fontSize(11).fillColor("#16a34a").text(`Discount: -${fmt(order.discount)}`, { align: "right" });
    }
    doc.fontSize(13).fillColor("#f97316").text(`Total: ${fmt(order.totalPrice)}`, { align: "right" });

    doc.moveDown(2);
    doc.fontSize(9).fillColor("#9ca3af").text("Thank you for shopping with ShopWave!", { align: "center" });

    doc.end();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;