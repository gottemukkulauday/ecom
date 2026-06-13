// =============================================
// ShopWave - Main Server File (Updated)
// =============================================

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ── Middleware ──────────────────────────────
app.use(cors());
app.use(express.json());

// ── Connect to MongoDB ──────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// ── Routes ──────────────────────────────────
app.use("/api/auth",     require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/cart",     require("./routes/cart"));
app.use("/api/orders",   require("./routes/orders"));
app.use("/api/admin",    require("./routes/admin"));
app.use("/api/wishlist", require("./routes/wishlist"));   // NEW
app.use("/api/coupons",  require("./routes/coupons"));   // NEW
app.use("/api/profile",  require("./routes/profile"));   // NEW

// ── Health Check ────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "ShopWave API is running 🛒" });
});

// ── Start Server ────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
