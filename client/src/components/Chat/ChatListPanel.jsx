import React, { useState, useEffect } from "react";
import { Search, Plus, Archive, Users } from "lucide-react";
import ChatItem from "./ChatItem";
import API from "../../api/api";
import { useAuth } from "../../context/AuthContext";
export default function ChatListPanel({ selectedChat, onSelectChat, darkMode = false, isContactList = false }) {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const res = await API.get("/auth/users");
        
        const fetchedUsers = res.data
          .filter((u) => u._id !== user._id) 
          .map(u => ({
            id: u._id,
            name: u.name || u.username || u.email,
            lastMessage: "Tap to chat", 
            time: "",
            unread: 0,
            status: "online", // Mock status
            avatar: u.name?.charAt(0).toUpperCase() || u.email?.charAt(0).toUpperCase(),
            backendUser: u 
          }));
          
        setUsers(fetchedUsers);
      } catch (err) {
        console.error("Failed to fetch users for list:", err);
      } finally {
        setIsLoading(false);
      }
    };
    if (user) {
        fetchUsers();
    }
  }, [user]);

  const filtered = users.filter(c =>
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectChat = (chatItem) => {
    if (onSelectChat) {
      onSelectChat(chatItem.backendUser); 
    }
  };

  return (
    <div className={`w-96 border-r flex flex-col ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-3">
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
            {isContactList ? 'Users' : 'Chats'}
          </h2>
          <button title="New Chat" className={`p-2 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>
            <Plus className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
          </button>
        </div>

        <div className="relative">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users..."
            className={`w-full pl-10 pr-4 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-orange-500 ${
              darkMode ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600' : 'bg-gray-100 text-gray-800 placeholder-gray-500 border-gray-200'
            }`}
          />
        </div>
      </div>
      
      {/* Archive link is for mockup/future group feature - hidden for now */}
      {/* <div className={`px-4 py-3 flex items-center gap-3 cursor-pointer ${darkMode ? 'hover:bg-gray-700 border-gray-700' : 'hover:bg-gray-50 border-gray-200'} border-b`}>
        <Archive className={`w-5 h-5 ${darkMode ? 'text-orange-400' : 'text-orange-500'}`} />
        <span className={`font-medium ${darkMode ? 'text-orange-400' : 'text-orange-500'}`}>Archive</span>
      </div> */}

      <div className="flex-1 overflow-y-auto">
        {isLoading && (
            <div className={`p-4 text-center ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Loading contacts...
            </div>
        )}
        {!isLoading && filtered.length === 0 && (
            <div className={`p-4 text-center ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                No users found.
            </div>
        )}

        {filtered.map(chat => (
          <ChatItem
            key={chat.id}
            chat={chat}
            selected={selectedChat?._id === chat.id} 
            onClick={() => handleSelectChat(chat)}
            darkMode={darkMode}
          />
        ))}
      </div>
    </div>
  );
}
