import express from "express";
import pool from "../db.js";
import { authMiddleware } from "../middlewares/requireAuth.js";

const router = express.Router();

// 👉 Get all users except self
router.get("/", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, mobile FROM users WHERE id != ?",
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

export default router;
