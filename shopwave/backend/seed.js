// =============================================
// ShopWave - Database Seed Script
// Run: node seed.js
// =============================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Product = require("./models/Product");
const User    = require("./models/User");
const Coupon  = require("./models/Coupon");

const products = [
  {
    name: "Apple iPhone 15 Pro",
    description: "The most powerful iPhone ever with A17 Pro chip, titanium design, and a 48MP main camera. Experience pro-level performance and a stunning 6.1-inch Super Retina XDR display.",
    price: 99999, image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format",
    category: "Smartphones", rating: 4.8, numReviews: 2340, stock: 50,
  },
  {
    name: "Dell XPS 15 Laptop",
    description: "Premium laptop with Intel Core i9, 32GB RAM, 1TB SSD, and a stunning 4K OLED display. Perfect for professionals and creators who demand the best.",
    price: 149999, image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&auto=format",
    category: "Laptops", rating: 4.6, numReviews: 876, stock: 30,
  },
  {
    name: "Sony WH-1000XM5 Headphones",
    description: "Industry-leading noise cancellation headphones with 30-hour battery life, crystal clear call quality, and premium sound. Perfect for travel and work.",
    price: 29999, image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&auto=format",
    category: "Audio", rating: 4.7, numReviews: 1532, stock: 75,
  },
  {
    name: "Nike Air Max 270",
    description: "Iconic Nike Air Max with a large Air unit for all-day comfort. Breathable mesh upper, foam midsole for lightweight cushioning, and a durable rubber outsole.",
    price: 9999, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format",
    category: "Footwear", rating: 4.5, numReviews: 3210, stock: 8, // low stock for demo
  },
  {
    name: 'Samsung 4K Smart TV 55"',
    description: "Crystal UHD 4K Smart TV with Tizen OS, built-in streaming apps, and Ambient Mode. A cinematic experience in your living room.",
    price: 54999, image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&auto=format",
    category: "Electronics", rating: 4.4, numReviews: 967, stock: 25,
  },
  {
    name: "Apple Watch Series 9",
    description: "Advanced health monitoring, crash detection, and the new Double Tap gesture. With Always-On Retina display and up to 18 hours battery life.",
    price: 41999, image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&auto=format",
    category: "Wearables", rating: 4.7, numReviews: 1845, stock: 5, // very low stock
  },
  {
    name: "Canon EOS R50 Camera",
    description: "Mirrorless camera with 24.2MP APS-C sensor, 4K video, and AI-powered subject tracking. Great for beginners and enthusiasts.",
    price: 64999, image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format",
    category: "Cameras", rating: 4.6, numReviews: 432, stock: 20,
  },
  {
    name: "Mechanical Gaming Keyboard",
    description: "RGB backlit mechanical keyboard with Cherry MX switches, per-key RGB lighting, and a durable aluminum frame. Built for serious gamers.",
    price: 7999, image: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600&auto=format",
    category: "Gaming", rating: 4.5, numReviews: 2100, stock: 90,
  },
];

// Demo coupons
const coupons = [
  { code: "SAVE10",  discountPercent: 10, maxDiscount: 500,  minOrder: 999,   isActive: true },
  { code: "FLAT20",  discountPercent: 20, maxDiscount: 1000, minOrder: 5000,  isActive: true },
  { code: "NEWUSER", discountPercent: 15, maxDiscount: 300,  minOrder: 0,     isActive: true },
  { code: "MEGA30",  discountPercent: 30, maxDiscount: 2000, minOrder: 10000, isActive: true },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    await Product.deleteMany({});
    await User.deleteMany({});
    await Coupon.deleteMany({});
    console.log("🗑️  Cleared existing data");

    await Product.insertMany(products);
    console.log(`✅ Inserted ${products.length} products`);

    await Coupon.insertMany(coupons);
    console.log(`✅ Inserted ${coupons.length} coupons`);
    console.log("   Codes: SAVE10 | FLAT20 | NEWUSER | MEGA30");

    const adminPassword = await bcrypt.hash("admin123", 10);
    await User.create({ name: "Admin", email: "admin@shopwave.com", password: adminPassword, isAdmin: true });
    console.log("✅ Admin: admin@shopwave.com / admin123");

    const userPassword = await bcrypt.hash("user123", 10);
    await User.create({ name: "John Doe", email: "john@example.com", password: userPassword });
    console.log("✅ User:  john@example.com / user123");

    console.log("\n🎉 Database seeded successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed error:", err);
    process.exit(1);
  }
}

seed();
