import React, { useState } from "react";
import useChatStore from "../useChatStore";
import api from "../API";

export default function Topbar() {
  const chat = useChatStore((s) => s.activeChat());
  const user = useChatStore((s) => s.user);
  const [members, setMembers] = useState([]);
  const [showPanel, setShowPanel] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!chat) {
    return (
      <div className="topbar">
        <h3>Select a chat to start messaging</h3>
      </div>
    );
  }

  // 🔹 Fetch and show group members
  const handleShowMembers = async () => {
    if (!chat.is_group) return; // only for groups
    try {
      setLoading(true);
      const res = await api.get(`/chats/${chat.id}/members`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      setMembers(res.data);
      setShowPanel(true);
    } catch (err) {
      console.error("❌ Error fetching members:", err);
      alert("Failed to load group members");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ===== Topbar Header ===== */}
      <div className="topbar">
        <div className="topbar-left">
          <img
            src={chat.avatar || "https://via.placeholder.com/40"}
            alt={chat.title || chat.name}
            className="avatar-img"
          />
          <div className="chat-info">
            <div
              className="chat-name"
              onClick={handleShowMembers}
              style={{
                cursor: chat.is_group ? "pointer" : "default",
                color: chat.is_group ? "#fff" : "#e0e0e0",
              }}
            >
              {chat.title || chat.name}
            </div>
            {chat.is_group && (
              <div style={{ fontSize: "12px", color: "#d1d1d1" }}>
                Click name to view members
              </div>
            )}
          </div>
        </div>
        <div className="topbar-right">
          <i className="topbar-icon fas fa-phone"></i>
          <i className="topbar-icon fas fa-video"></i>
          <i className="topbar-icon fas fa-ellipsis-v"></i>
        </div>
      </div>

      {/* ===== Members Panel (slides in from right) ===== */}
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

          {loading ? (
            <p>Loading members...</p>
          ) : members.length > 0 ? (
            <ul className="member-list">
              {members.map((m) => (
                <li
                  key={m.id}
                  style={{
                    marginBottom: "10px",
                    padding: "8px 10px",
                    borderBottom: "1px solid #eee",
                  }}
                >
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
            onClick={() => setShowPanel(false)}
            style={{
              marginTop: "20px",
              padding: "10px 16px",
              border: "none",
              background: "#008069",
              color: "#fff",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Close
          </button>
        </div>
      )}
    </>
  );
}
