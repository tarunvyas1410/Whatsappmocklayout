import express from "express";
import pool from "../db.js";

const router = express.Router();

// Get messages of a chat
router.get("/:chatId/messages", async (req, res) => {
  try {
    const { chatId } = req.params;

    const [rows] = await pool.query(
      "SELECT m.id, m.chat_id, m.sender_id, m.text, m.time, u.name AS sender_name \
       FROM messages m \
       JOIN users u ON m.sender_id = u.id \
       WHERE m.chat_id = ? \
       ORDER BY m.time ASC",
      [chatId]
    );

    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching messages:", err.message);
    res.status(500).json({ error: "Server error while fetching messages" });
  }
});

// Send a new message
router.post("/:chatId/messages", async (req, res) => {
  try {
    const { chatId } = req.params;
    
    const { sender_id, text } = req.body;

    if (!sender_id || !text) {
      return res.status(400).json({ error: "sender_id and text are required" });
    }

    const [result] = await pool.query(
      "INSERT INTO messages (chat_id, sender_id, text, time) VALUES (?, ?, ?, NOW())",
      [chatId, sender_id, text]
    );

    const newMessage = {
      id: result.insertId,
      chat_id: chatId,
      sender_id,
      text,
      time: new Date(),
    };
    res.status(201).json(newMessage);
  } catch (err) {
    console.error("❌ Error sending message:", err.message);
    res.status(500).json({ error: "Server error while sending message" });
  }
});
// ✅ Mark messages as read
router.post("/:chatId/read", async (req, res) => {
  try {
    const { chatId } = req.params;
    const { user_id } = req.body;

    await pool.query(
      "UPDATE messages SET is_read = 1 WHERE chat_id = ? AND sender_id != ?",
      [chatId, user_id]
    );

    res.json({ success: true });
  } catch (err) {
    console.error("❌ Error marking as read:", err.message);
    res.status(500).json({ error: "Failed to mark messages as read" });
  }
});


export default router;
