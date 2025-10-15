import React, { useState, useEffect, useRef } from "react";
import useChatStore from "../useChatStore";
import api from "../API";

export default function ChatWindow() {
  const activeChat = useChatStore((s) => s.activeChat());
  const sendMessage = useChatStore((s) => s.sendMessage);
  const user = useChatStore((s) => s.user);
  const [text, setText] = useState("");
  const [members, setMembers] = useState([]);
  const [showPanel, setShowPanel] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages]);

  if (!activeChat) {
    return (
      <div className="empty-state">
        <h2>Select a chat to start messaging</h2>
      </div>
    );
  }

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage(activeChat.id, text);
    setText("");
  };

  const handleShowMembers = async () => {
    if (!activeChat.is_group) return;
    try {
      const res = await api.get(`/chats/${activeChat.id}/members`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      setMembers(res.data);
      setShowPanel(true);
    } catch (err) {
      console.error("❌ Error fetching members:", err);
    }
  };

  return (
    <div className="chat-window">
      {/* 🔹 Topbar */}
      <div className="topbar">
        <div className="topbar-left">
          <img
            src="https://via.placeholder.com/40"
            alt={activeChat.title || activeChat.name}
            className="avatar-img"
          />
          <div className="chat-info">
            <span
              className="chat-name"
              onClick={handleShowMembers}
              style={{
                cursor: activeChat.is_group ? "pointer" : "default",
                color: activeChat.is_group ? "#fff" : "#e0e0e0",
              }}
            >
              {activeChat.title}
            </span>
            {activeChat.is_group && (
              <div className="chat-status">Click to view members</div>
            )}
          </div>
        </div>
        <div className="topbar-right">
          <i className="topbar-icon fas fa-phone" title="Voice Call"></i>
          <i className="topbar-icon fas fa-video" title="Video Call"></i>
          <i className="topbar-icon fas fa-ellipsis-v"></i>
        </div>
      </div>

      {/* 🔹 Members Panel */}
      {showPanel && (
        <div
          className="group-info-panel"
          style={{
            position: "fixed",
            top: 0,
            right: 0,
            width: "320px",
            height: "100vh",
            background: "#fff",
            borderLeft: "1px solid #ddd",
            boxShadow: "-2px 0 8px rgba(0,0,0,0.15)",
            padding: "20px",
            animation: "slideIn 0.3s ease-out",
            zIndex: 2000,
            overflowY: "auto",
          }}
        >
          <h3 style={{ marginBottom: "15px", color: "#008069" }}>
            👥 Group Members
          </h3>

          {members.length > 0 ? (
            <ul className="member-list">
              {members.map((m) => (
                <li key={m.id}>
                  <strong>{m.name}</strong>
                  <br />
                  <small style={{ color: "#777" }}>{m.mobile}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: "#888" }}>No members found</p>
          )}

          <button
            className="close-btn"
            style={{
              marginTop: "15px",
              background: "#008069",
              color: "#fff",
              padding: "8px 14px",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
            onClick={() => setShowPanel(false)}
          >
            Close
          </button>
        </div>
      )}

      {/* 🔹 Messages */}
      <div className="messages">
        {(activeChat.messages || []).map((msg, i) => {
          const isMe = msg.sender_id === user.id;
          return (
            <div key={i} className={`message ${isMe ? "me" : "them"}`}>
              {/* ✅ Sender Name (only show in group or if not me) */}
              {activeChat.is_group && !isMe && (
                <div className="sender-name" style={{ fontWeight: "bold", color: "#0b6b43", marginBottom: "4px" }}>
                  {msg.sender_name}
                </div>
              )}

              <span className="message-text">{msg.text}</span>
              <span className="message-time">
                <span className="check-marks">✓✓</span>{" "}
                <span className="time-text">
                  {new Date(msg.time).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* 🔹 Composer */}
      <div className="composer">
        <input
          type="text"
          placeholder="Type a message"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button onClick={handleSend}>➤</button>
      </div>
    </div>
  );
}
