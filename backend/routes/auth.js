import express from "express";
import jwt from "jsonwebtoken";
import pool from "../db.js";

const router = express.Router();

// Signup
router.post("/signup", async (req, res) => {
  const { mobile, name } = req.body;
  if (!mobile || !name) return res.status(400).json({ error: "Mobile and name required" });

  try {
    const [existing] = await pool.query("SELECT * FROM users WHERE mobile=?", [mobile]);
    if (existing.length > 0) return res.status(400).json({ error: "User already exists" });

    const [result] = await pool.query(
      "INSERT INTO users (mobile, name) VALUES (?, ?)",
      [mobile, name]
    );

    const user = { id: result.insertId, mobile, name };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { mobile } = req.body;
  if (!mobile) return res.status(400).json({ error: "Mobile required" });

  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE mobile=?", [mobile]);
    if (rows.length === 0) return res.status(404).json({ error: "User not found" });

    const user = rows[0];
    const token = jwt.sign(
      { id: user.id, mobile: user.mobile, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
