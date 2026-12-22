const express = require("express");
const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config");
const auth = require("../middleware/auth");
const User = require("../models/User");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  // Strings only: an object here could otherwise be read as a MongoDB query operator.
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign({ userId: user._id, email: user.email, role: user.role }, jwtSecret, { expiresIn: "7d" });
  res.json({ token, email: user.email, role: user.role });
});

router.get("/verify", auth, (req, res) => res.json({ valid: true, user: req.user }));

module.exports = router;
