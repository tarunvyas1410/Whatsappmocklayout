import React, { useEffect, useState } from "react";
import useChatStore from "../useChatStore";

export default function Sidebar() {
  const store = useChatStore();
  const {
    user,
    chats,
    fetchChats,
    fetchUsers,
    createGroup,
    setActiveChat,
    logout,
    addContact,
    fetchContacts,
    usersList = [],
    contacts = [],
  } = store;

  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [selected, setSelected] = useState([]);
  const [title, setTitle] = useState("");
  const [mobile, setMobile] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchChats();
    fetchContacts();
    // eslint-disable-next-line
  }, []);

  // ✅ Helper: get display name for chat
  const getChatDisplayName = (chat) => {
    if (chat.is_group) return chat.title; // group chat name

    // For private chat — find the other user
    if (chat.members && Array.isArray(chat.members)) {
      const other = chat.members.find((m) => m.id !== user.id);
      return other?.name || other?.mobile || "Unknown";
    }

    // Fallbacks
    return chat.name || chat.title || "Unknown";
  };

  const toggle = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreateGroup = async () => {
    if (!title || selected.length === 0) {
      alert("Please enter group name and select members");
      return;
    }

    const token = localStorage.getItem("token");
    const result = await createGroup(title, selected, token);

    if (result) {
      alert("✅ Group created successfully!");
      setShowGroupModal(false);
      setTitle("");
      setSelected([]);
      fetchChats(token);
    } else {
      alert("❌ Failed to create group");
    }
  };

  const handleAddContact = async () => {
    if (!mobile) {
      alert("Please enter mobile number");
      return;
    }

    await addContact(mobile);
    setMobile("");
    setShowContactModal(false);
  };

  const filteredChats = chats.filter((chat) => {
    const displayName = getChatDisplayName(chat);
    return displayName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (!user) return <div className="loading">Loading chats...</div>;

  return (
    <div className="sidebar">
      {/* --- TOPBAR --- */}
      <div className="sidebar-topbar">
        <div className="user-mobile">{user?.mobile}</div>
        <div className="sidebar-actions">
          <button
            onClick={() => {
              const token = localStorage.getItem("token");
              fetchUsers(token);
              setShowGroupModal(true);
            }}
          >
            ➕ New Group
          </button>

          <button onClick={() => setShowContactModal(true)}>📇Add Contact</button>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      {/* --- SEARCH BOX --- */}
      <div className="search input">
        <input
          type="text"
          placeholder="🔍 Search chats..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* --- CHATS LIST --- */}
      <ul className="chat-list">
        {filteredChats.length > 0 ? (
          filteredChats.map((chat) => (
            <li
              key={chat.id}
              className="chat-item"
              onClick={() => setActiveChat(chat.id)}
            >
              <div className="avatar-placeholder">
                {getChatDisplayName(chat).charAt(0).toUpperCase()}
              </div>

              <div className="meta">
                <div className="name-row">
                  <div className="name">{getChatDisplayName(chat)}</div>
                  {chat.unreadCount > 0 && (
                    <span className="badge">{chat.unreadCount}</span>
                  )}
                </div>
                <div className="last">
                  {chat?.lastMessage || "No messages yet"}
                </div>
              </div>
            </li>
          ))
        ) : (
          <li className="no-results">No chats found</li>
        )}
      </ul>

      {/* --- CONTACTS LIST --- */}
      {contacts.length > 0 && (
        <div className="contacts-section">
          <h4 className="contacts-title">Contacts</h4>
          <div className="contacts-list">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="contact-card"
                onClick={() => store.openPrivateChat(c.id)}
                style={{ cursor: "pointer" }}
              >
                <div className="contact-avatar">
                  {c.name ? c.name.charAt(0).toUpperCase() : "?"}
                </div>
                <div className="contact-info">
                  <div className="contact-name">{c.name}</div>
                  <div className="contact-mobile">{c.mobile}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- NEW GROUP MODAL --- */}
      {showGroupModal && (
        <div className="modal active" onClick={() => setShowGroupModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3>Create New Group</h3>
            <input
              type="text"
              placeholder="Enter group name..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <input
              type="search"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="user-list">
              {usersList
                .filter(
                  (u) =>
                    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    u.mobile.includes(searchTerm)
                )
                .map((u) => (
                  <label key={u.id}>
                    <input
                      type="checkbox"
                      checked={selected.includes(u.id)}
                      onChange={() => toggle(u.id)}
                    />
                    {u.name} ({u.mobile})
                  </label>
                ))}
            </div>

            <button onClick={handleCreateGroup}>Create Group</button>
            <button onClick={() => setShowGroupModal(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* --- ADD CONTACT MODAL --- */}
      {showContactModal && (
        <div className="modal active" onClick={() => setShowContactModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3>Add New Contact</h3>
            <input
              type="text"
              placeholder="Enter mobile number..."
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
            />
            <button onClick={handleAddContact}>Add Contact</button>
            <button onClick={() => setShowContactModal(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
