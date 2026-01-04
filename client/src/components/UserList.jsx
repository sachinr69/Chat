import React, { useEffect, useState } from "react";
import API from "../api/api";
import LeftSidebar from "./UI/LeftSidebar"; 
import ChatListPanel from "./Chat/ChatListPanel"; 


export default function UserList({ currentUserId, onSelectUser, activeView, setActiveView, darkMode, onLogout }) {
  const [users, setUsers] = useState([]);
  const [showContactDropdown, setShowContactDropdown] = useState(false);
  const currentUser = { id: currentUserId, avatar: 'U' }; 
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await API.get("/auth/users");
        const fetchedUsers = res.data
          .filter((u) => u._id !== currentUserId)
          .map(u => ({
            id: u._id,
            name: u.name || u.username || u.email, 
            email: u.email,
            avatar: (u.name || u.email)?.charAt(0).toUpperCase(),
            status: "online", 
          }));
          
        setUsers(fetchedUsers);
      } catch (err) {
        console.error("Failed to fetch users:", err);
      }
    };
    if (currentUserId) {
        fetchUsers();
    }
  }, [currentUserId]);


  return (
    <LeftSidebar
        activeView={activeView}
        setActiveView={setActiveView}
        onViewChange={setActiveView}
        onLogout={onLogout}
        onCreateGroup={() => console.log("Group creation not yet supported by backend.")} 
        darkMode={darkMode}
        currentUser={currentUser}
        contacts={users} 
        showContactDropdown={showContactDropdown}
        setShowContactDropdown={setShowContactDropdown}
        onSelectContact={(contact) => {
            onSelectUser(contact);
            setActiveView("chats");
        }}
    />
  );
}
