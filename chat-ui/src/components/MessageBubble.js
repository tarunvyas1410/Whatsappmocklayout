import React from "react";

export default function MessageBubble({ msg }) {
  const isMe = msg.from === "me" || msg.userId; // backend messages have userId

  return (
    <div className={`message ${isMe ? "me" : "them"}`}>
      <div className="text">{msg.text}</div>
      <div className="time">
        {new Date(msg.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </div>
    </div>
  );
}
