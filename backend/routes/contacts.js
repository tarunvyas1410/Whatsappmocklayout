import express from "express";
import pool from "../db.js";
import { authMiddleware } from "../middlewares/requireAuth.js";

const router = express.Router();

// ✅ Add new contact
router.post("/add", authMiddleware, async (req, res) => {
  const { mobile } = req.body;
  const userId = req.user?.id;

  if (!mobile) return res.status(400).json({ error: "Mobile number is required" });
  if (!userId) return res.status(401).json({ error: "Unauthorized user" });

  try {
    // ✅ Check if user exists
    const [users] = await pool.query(
      "SELECT id, name, mobile FROM users WHERE mobile = ?",
      [mobile]
    );

    if (users.length === 0)
      return res.status(404).json({ error: "User not found" });

    const contactId = users[0].id;
    if (contactId === userId)
      return res.status(400).json({ error: "You cannot add yourself" });

    // ✅ Check for duplicate contact
    const [existing] = await pool.query(
      "SELECT * FROM contacts WHERE user_id = ? AND contact_id = ?",
      [userId, contactId]
    );
    if (existing.length > 0)
      return res.status(400).json({ error: "Contact already added" });

    // ✅ Add new contact
    await pool.query(
      "INSERT INTO contacts (user_id, contact_id) VALUES (?, ?)",
      [userId, contactId]
    );

    res.json({ message: "Contact added successfully", contact: users[0] });
  } catch (err) {
    console.error("🔥 Detailed error while adding contact:", err.message, err.stack);
    res.status(500).json({
      error: "Server error",
      details: err.message,
    });
  }
});

// ✅ Fetch contacts
router.get("/", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT u.id, u.name, u.mobile
      FROM contacts c
      JOIN users u ON c.contact_id = u.id
      WHERE c.user_id = ?
      `,
      [req.user.id]
    );

    res.json(rows);
  } catch (err) {
    console.error("🔥 Error fetching contacts:", err.message, err.stack);
    res.status(500).json({
      error: "Server error",
      details: err.message,
    });
  }
});

export default router;
