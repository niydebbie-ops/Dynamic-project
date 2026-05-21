const express = require("express");
const { createAdminToken } = require("../middleware/adminAuth");

const router = express.Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_SECRET) {
    return res.status(500).json({
      message: "Admin environment variables are not configured."
    });
  }

  if (username !== process.env.ADMIN_USERNAME || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: "Invalid username or password." });
  }

  res.json({
    message: "Login successful.",
    username,
    token: createAdminToken(username)
  });
});

module.exports = router;
