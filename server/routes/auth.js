const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

router.post("/signup", async (req, res) => {
  try {
    const { email, password, role, fullName, organizationName } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ error: "email, password, role are required" });
    }
    if (!["donor", "receiver"].includes(role)) {
      return res.status(400).json({ error: "invalid role" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({ email, passwordHash, role, fullName, organizationName });
    return res.status(201).json({ id: user._id, email: user.email, role: user.role });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "email and password required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    console.log('User found in database:', {
      fullName: user.fullName,
      organizationName: user.organizationName,
      role: user.role
    });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET || "dev_secret", { expiresIn: "7d" });
    
    // Return the appropriate name based on role
    const displayName = user.fullName || user.organizationName || 'User';
    
    return res.json({ 
      token, 
      role: user.role, 
      fullName: displayName,
      organizationName: user.organizationName 
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;


