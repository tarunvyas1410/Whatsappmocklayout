import React from "react";
import useChatStore from "./useChatStore";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import Login from "./login";
import "./App.css";


export default function App() {
  const user = useChatStore((s) => s.user);
  const activeChat = useChatStore((s) => s.activeChat);

  if (!user) { 
    return <Login />; // ✅ login with mobile
  }

  return (
    <div className="app">
      {/* Sidebar */}
      <Sidebar />

      {/* Chat Window */}
      <div className="main">
        {activeChat ? (
          <ChatWindow />
        ) : (
          <div className="placeholder">
            <h2>Select a chat to start messaging</h2>
          </div>
        )}
      </div>
    </div>
  );
}
