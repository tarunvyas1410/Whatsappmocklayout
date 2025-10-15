import express from "express";
import pool from "../db.js";
import { authMiddleware } from "../middlewares/requireAuth.js";

const router = express.Router();

// ✅ Fetch group members
router.get("/:chatId/members", async (req, res) => {
  try {
    const { chatId } = req.params;
    console.log(chatId);
    const [members] = await pool.query(
      `SELECT u.id, u.name, u.mobile
       FROM chat_members cm
       JOIN users u ON cm.user_id = u.id
       WHERE cm.chat_id = ?`,
      [chatId]
    );

    res.json(members);
  } catch (err) {
    console.error("❌ Error fetching group members:", err.message);
    res.status(500).json({ error: "Server error while fetching members" });
  }
});


// 👉 Get all chats (private + groups) where user is member
// 👉 Get all chats with unread count
router.get("/", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const [chats] = await pool.query(
      `SELECT c.id, c.title, c.is_group,
              (SELECT COUNT(*) FROM messages m 
               WHERE m.chat_id = c.id 
               AND m.sender_id != ? 
               AND m.is_read = 0) AS unreadCount,
              (SELECT text FROM messages m WHERE m.chat_id = c.id ORDER BY m.time DESC LIMIT 1) AS lastMessage
       FROM chats c
       JOIN chat_members cm ON c.id = cm.chat_id
       WHERE cm.user_id = ?`,
      [userId, userId]
    );

    res.json(chats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch chats" });
  }
});


// 👉 Create a group chat
router.post("/group", authMiddleware, async (req, res) => {
  try {
    const { title, members } = req.body; // members = array of userIds
    if (!title || !Array.isArray(members) || members.length < 1) {
      return res.status(400).json({ error: "Group title and members required" });
    }

    // create chat
    const [chatResult] = await pool.query(
      "INSERT INTO chats (title, is_group, created_by) VALUES (?, 1, ?)",
      [title, req.user.id]
    );
    const chatId = chatResult.insertId;

    // add creator
    await pool.query("INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?)", [
      chatId,
      req.user.id,
    ]);

    // add members
    for (let memberId of members) {
      await pool.query("INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?)", [
        chatId,
        memberId,
      ]);
    }

    res.json({ chatId, title, is_group: 1 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create group" });
  }
});

  // ✅ Create or get existing private chat
router.post("/private", authMiddleware, async (req, res) => {
  try {
    const { userId } = req.body;
    const currentUserId = req.user.id;

    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    // 1️⃣ Check if private chat already exists between the two users
    const [existingChat] = await pool.query(
      `SELECT c.* FROM chats c
       JOIN chat_members cm1 ON c.id = cm1.chat_id
       JOIN chat_members cm2 ON c.id = cm2.chat_id
       WHERE c.is_group = 0 AND cm1.user_id = ? AND cm2.user_id = ?`,
      [currentUserId, userId]
    );


    if (existingChat.length > 0) {
      return res.json(existingChat[0]);
    }

    // 2️⃣ Create new private chat
    const [chatResult] = await pool.query(
      "INSERT INTO chats (title, is_group, created_by) VALUES (?, 0, ?)",
      ["Private Chat", currentUserId]
    );

    const chatId = chatResult.insertId;

    // 3️⃣ Add both users as members
    await pool.query(
      "INSERT INTO chat_members (chat_id, user_id) VALUES (?, ?), (?, ?)",
      [chatId, currentUserId, chatId, userId]
    );

    // 4️⃣ Fetch and return new chat
    const [newChat] = await pool.query("SELECT * FROM chats WHERE id = ?", [chatId]);

    res.json(newChat[0]);
  } catch (err) {
    console.error("❌ Error creating/fetching private chat:", err.message);
    res.status(500).json({ error: "Server error while creating private chat" });
  }
});


export default router;
