const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "apple_ecom_super_secret_jwt_key_2026";


router.post("/signup", async (req, res) => {
  try {
    const { fullname, password } = req.body;

    if (!fullname || !password) {
      return res.status(400).json({ error: "Please provide both name and password" });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long" });
    }

    
    const existingUser = await User.findOne({ fullname });
    if (existingUser) {
      return res.status(400).json({ error: "Username is already taken" });
    }

    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    
    const newUser = new User({
      fullname,
      password: hashedPassword,
      cart: []
    });

    await newUser.save();

    res.status(201).json({ success: true, message: "User registered successfully" });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Server error during registration" });
  }
});


router.post("/login", async (req, res) => {
  try {
    const { fullname, password } = req.body;

    if (!fullname || !password) {
      return res.status(400).json({ error: "Please provide name and password" });
    }

    const user = await User.findOne({ fullname });
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "7d" });

    
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000, 
      sameSite: "lax"
    });

    res.json({
      success: true,
      user: {
        id: user._id,
        fullname: user.fullname
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Server error during login" });
  }
});


router.get("/me", async (req, res) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.json({ user: null });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.json({ user: null });
    }

    res.json({
      user: {
        id: user._id,
        fullname: user.fullname
      }
    });
  } catch (error) {
    console.error("Auth-me verification error:", error.message);
    res.json({ user: null });
  }
});


router.post("/logout", (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });
    res.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ error: "Server error during logout" });
  }
});

module.exports = router;
