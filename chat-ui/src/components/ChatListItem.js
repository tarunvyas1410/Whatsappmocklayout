import React from "react";

function ChatListItem({ chat, active, onClick }) {
  return (
    <div
      className={`chat-list-item ${active ? "active" : ""}`}
      onClick={onClick}
    >
      <div className="avatar">{chat.name[0]}</div>
      <div className="chat-info">
        <div className="chat-name">{chat.name}</div>
        <div className="chat-last">{chat.lastMsg}</div>
      </div>
    </div>
  );
}

export default ChatListItem;
