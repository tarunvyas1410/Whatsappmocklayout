import { create } from "zustand";
import { persist } from "zustand/middleware";
import api from "./API";

const useChatStore = create(
  persist(
    (set, get) => ({
      user: null,
      chats: [],
      contacts: [],
      usersList: [],
      activeChatId: null,

      // ✅ Add new contact
      addContact: async (mobile) => {
        try {
          const token = get().user?.token || localStorage.getItem("token");
          if (!token) throw new Error("User not logged in");

          const res = await api.post(
            "/contacts/add",
            { mobile },
            { headers: { Authorization: `Bearer ${token}` } }
          );

          alert(res.data.message || "Contact added successfully");
          await get().fetchContacts();
        } catch (err) {
          console.error("❌ Add contact error:", err.response?.data || err.message);
          alert(err.response?.data?.error || "Failed to add contact");
        }
      },

      // ✅ Fetch contacts
      fetchContacts: async () => {
        try {
          const token = get().user?.token || localStorage.getItem("token");
          const res = await api.get("/contacts", {
            headers: { Authorization: `Bearer ${token}` },
          });
          set({ contacts: res.data });
        } catch (err) {
          console.error("❌ Fetch contacts error:", err.response?.data || err.message);
        }
      },

      // ✅ Fetch all users
      fetchUsers: async () => {
        try {
          const token = get().user?.token || localStorage.getItem("token");
          const res = await api.get("/users", {
            headers: { Authorization: `Bearer ${token}` },
          });
          set({ usersList: res.data });
        } catch (err) {
          console.error("❌ Fetch users error:", err.response?.data || err.message);
        }
      },

      // ✅ Fetch chats
      fetchChats: async () => {
        try {
          const token = get().user?.token || localStorage.getItem("token");
          const res = await api.get("/chats", {
            headers: { Authorization: `Bearer ${token}` },
          });
          set({ chats: res.data });
        } catch (err) {
          console.error("❌ Fetch chats error:", err.response?.data || err.message);
        }
      },

      // ✅ Create group
      createGroup: async (title, memberIds) => {
        try {
          const token = get().user?.token || localStorage.getItem("token");
          const user = get().user;
          const res = await api.post(
            "/chats/group",
            { title, members: memberIds, createdBy: user.id },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          set((state) => ({ chats: [...state.chats, res.data] }));
          console.log("✅ Group created:", res.data);
          return res.data;
        } catch (err) {
          console.error("❌ Create group error:", err.response?.data || err.message);
        }
      },

      // ✅ Fetch group members
      fetchGroupMembers: async (chatId) => {
        try {
          const res = await api.get(`/chats/${chatId}/members`);
          return res.data;
        } catch (err) {
          console.error("❌ Fetch group members error:", err.response?.data || err.message);
          return [];
        }
      },

      // ✅ Create or open private chat with contact
      // ✅ Create or open private chat with contact
openPrivateChat: async (userId) => {
  try {
    const token = get().user?.token || localStorage.getItem("token");
    if (!token) throw new Error("User not logged in");

    // Check if a private chat with this contact already exists
    const existing = get().chats.find(
      (c) => c.is_group === 0 && c.members?.some((m) => m.id === userId)
    );

    if (existing) {
      set({ activeChatId: existing.id });
      return existing;
    }

    // Otherwise, create a new 1:1 chat
    const res = await api.post(
      "/chats/private",
      { userId },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const newChat = res.data;
    if (newChat) {
      set((state) => ({
        chats: [...state.chats, newChat],
        activeChatId: newChat.id,
      }));
    }

    return newChat;
  } catch (err) {
    console.error("❌ Open private chat error:", err.response?.data || err.message);
  }
},


      // ✅ Set active chat
      setActiveChat: async (chatId) => {
        const token = get().user?.token || localStorage.getItem("token");
        const user = get().user;
        set({ activeChatId: chatId });

        try {
          const res = await api.get(`/chats/${chatId}/messages`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          set((state) => ({
            chats: state.chats.map((chat) =>
              chat.id === chatId ? { ...chat, messages: res.data, unreadCount: 0 } : chat
            ),
          }));

          await api.post(`/chats/${chatId}/read`, { user_id: user.id });
        } catch (err) {
          console.error("❌ Set active chat error:", err.response?.data || err.message);
        }
      },

      // ✅ Send message
      sendMessage: async (chatId, text) => {
        try {
          const user = get().user;
          const res = await api.post(`/chats/${chatId}/messages`, {
            sender_id: user.id,
            text,
          });
          const newMsg = res.data;
          set((state) => ({
            chats: state.chats.map((chat) =>
              chat.id === chatId
                ? { ...chat, messages: [...(chat.messages || []), newMsg] }
                : chat
            ),
          }));
        } catch (err) {
          console.error("❌ Send message error:", err.response?.data || err.message);
        }
      },

      // ✅ Authentication
      setUser: (user) => set({ user }),
      logout: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        set({ user: null, chats: [], contacts: [], activeChatId: null });
      },

      // ✅ Active chat getter
      activeChat: () => {
        const { activeChatId, chats } = get();
        return chats.find((c) => c.id === activeChatId) || null;
      },
    }),
    { name: "chat-storage" }
  )
);

export default useChatStore;
