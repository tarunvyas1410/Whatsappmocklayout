import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chats.js";
import messageRoutes from "./routes/messages.js";
import userRoutes from "./routes/users.js";
import contactsRoutes from "./routes/contacts.js";


dotenv.config();
const app = express();

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000 ",
    credentials: true,
  })
);

// Routes
app.use("/api/auth", authRoutes);       // login/signup
app.use("/api/chats", chatRoutes);      // chat list
app.use("/api/chats", messageRoutes);   // messages for each chat
app.use("/api/users", userRoutes);      // user search
app.use("/api/contacts", contactsRoutes); // contacts management
// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
