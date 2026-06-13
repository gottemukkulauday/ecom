// ── Wishlist Routes ──────────────────────────
// GET    /api/wishlist          - Get user's wishlist
// POST   /api/wishlist/:id      - Add product to wishlist
// DELETE /api/wishlist/:id      - Remove product from wishlist

const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect } = require("../middleware/auth");

// Get wishlist (populated with product details)
router.get("/", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("wishlist");
    res.json(user.wishlist);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Toggle: add if not present, remove if already there
router.post("/:productId", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const pid = req.params.productId;
    const isInWishlist = user.wishlist.includes(pid);

    if (isInWishlist) {
      // Remove from wishlist
      user.wishlist = user.wishlist.filter((id) => id.toString() !== pid);
    } else {
      // Add to wishlist
      user.wishlist.push(pid);
    }

    await user.save();
    const updated = await User.findById(req.user._id).populate("wishlist");
    res.json({ wishlist: updated.wishlist, added: !isInWishlist });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
