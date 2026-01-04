import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import UserList from "../components/UserList";
import ChatWindow from "../components/Chat/ChatWindow";
import SettingsPage from "../components/SettingsPage";
import ProfilePage from "../components/ProfilePage";
import ContactList from "../components/ContactList";
import ChatListPanel from "../components/Chat/ChatListPanel";

// Placeholder for new components (to be implemented later)
function EmptyPanel({ text, darkMode }) {
    return (
        <div className={`flex-1 flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} text-lg`}>
            {text}
        </div>
    );
}

export default function ChatPage() {
  const { user, logout } = useAuth();
  const [selectedUser, setSelectedUser] = useState(null);
  const [activeView, setActiveView] = useState("chats");
  const [darkMode, setDarkMode] = useState(false); 
  
  const currentUserId = user?._id;

  // 1. Dark Mode Effect - applied globally
  useEffect(() => {
    if (darkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [darkMode]);

  // 2. Map user data to a simplified structure for ProfilePage
  const currentUserProfile = user ? {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase(),
    status: "online",
  } : {};


  if (!currentUserId) return null; // Should be handled by App.jsx redirect to Login

  return (
    <div
      className={`flex h-screen w-full ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-900"
      }`}
    >
      {/* Left Sidebar (Now integrated with UserList logic) */}
      <UserList
        currentUserId={currentUserId}
        onSelectUser={setSelectedUser}
        activeView={activeView}
        setActiveView={setActiveView}
        darkMode={darkMode}
        onLogout={logout}
      />

      {/* Conditional Main Views */}
      
      {/* CHATS View (Main Messaging Area) */}
      {activeView === "chats" && (
        <>
          {/* This panel now holds the list of available users to chat with */}
          {/* We reuse ChatListPanel's styling for a better look and pass users to it */}
          <ChatListPanel
            currentUserId={currentUserId}
            selectedChat={selectedUser}
            onSelectChat={setSelectedUser}
            darkMode={darkMode}
          />

          <ChatWindow
            receiver={selectedUser} // Selected user from UserList
            darkMode={darkMode}
          />
        </>
      )}

      {/* CONTACTS View */}
      {activeView === "contacts" && (
        <ContactList 
          currentUserId={currentUserId}
          darkMode={darkMode} 
          onSelectContact={setSelectedUser}
        />
      )}

      {/* PROFILE View */}
      {activeView === "profile" && (
        <ProfilePage currentUser={currentUserProfile} darkMode={darkMode} />
      )}

      {/* SETTINGS View */}
      {activeView === "settings" && (
        <SettingsPage
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          onLogout={logout}
        />
      )}
      
      {/* Default/Catch-all View */}
      {activeView === "groups" && (
        <EmptyPanel text="Group management is coming soon!" darkMode={darkMode} />
      )}

    </div>
  );
}
