const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "apple_ecom_super_secret_jwt_key_2026";


const authenticateUser = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ error: "Access denied. Please log in first." });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: "User not found or invalid token." });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Cart auth error:", error.message);
    res.status(401).json({ error: "Authentication failed. Please log in." });
  }
};


router.get("/", authenticateUser, async (req, res) => {
  try {
    res.json({ items: req.user.cart });
  } catch (error) {
    console.error("Get cart error:", error);
    res.status(500).json({ error: "Server error retrieving cart" });
  }
});


router.post("/", authenticateUser, async (req, res) => {
  try {
    const { productId, name, price, category, icon } = req.body;

    if (!productId || !name || !price || !category || !icon) {
      return res.status(400).json({ error: "Please provide all required product details" });
    }

    const user = req.user;
    
    
    const itemIndex = user.cart.findIndex((item) => item.productId === productId);

    if (itemIndex > -1) {
      
      user.cart[itemIndex].quantity += 1;
    } else {
      
      user.cart.push({
        productId,
        name,
        price,
        category,
        icon,
        quantity: 1
      });
    }

    await user.save();
    res.json({ items: user.cart });
  } catch (error) {
    console.error("Add to cart error:", error);
    res.status(500).json({ error: "Server error adding item to cart" });
  }
});


router.patch("/:productId", authenticateUser, async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (quantity === undefined || quantity < 1) {
      return res.status(400).json({ error: "Please provide a valid quantity (minimum 1)" });
    }

    const user = req.user;
    const item = user.cart.find((item) => item.productId === productId);

    if (!item) {
      return res.status(404).json({ error: "Item not found in cart" });
    }

    item.quantity = quantity;
    await user.save();
    res.json({ items: user.cart });
  } catch (error) {
    console.error("Update cart error:", error);
    res.status(500).json({ error: "Server error updating cart quantity" });
  }
});


router.delete("/:productId", authenticateUser, async (req, res) => {
  try {
    const { productId } = req.params;
    const user = req.user;

    const initialLength = user.cart.length;
    user.cart = user.cart.filter((item) => item.productId !== productId);

    if (user.cart.length === initialLength) {
      return res.status(404).json({ error: "Item not found in cart" });
    }

    await user.save();
    res.json({ items: user.cart });
  } catch (error) {
    console.error("Remove from cart error:", error);
    res.status(500).json({ error: "Server error removing item from cart" });
  }
});


router.delete("/", authenticateUser, async (req, res) => {
  try {
    const user = req.user;
    user.cart = [];
    await user.save();
    res.json({ success: true, items: [] });
  } catch (error) {
    console.error("Clear cart error:", error);
    res.status(500).json({ error: "Server error clearing cart" });
  }
});

module.exports = router;
