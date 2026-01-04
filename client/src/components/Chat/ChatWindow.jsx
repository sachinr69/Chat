import React, { useState, useEffect, useRef } from 'react';
import { Video, Phone, Search, MoreVertical, Paperclip, Smile, Send, MessageCircle } from 'lucide-react';
import API from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../hooks/useSocket";
import MessageBubble from "./MessageBubble";

export default function ChatWindow({ receiver, darkMode }) { 
  const { user } = useAuth();
  const socket = useSocket(user?._id);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null); 

  // --- Data Fetching ---
  useEffect(() => {
    if (!receiver?._id) {
        setMessages([]);
        return;
    }

    const fetchMessages = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await API.get(`/messages/${receiver._id}`);
        const mappedMessages = res.data.map(m => ({
            id: m._id,
            text: m.content,
            isMine: m.senderId === user._id,
            time: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            image: false,
            file: null,
            senderId: m.senderId 
        }));
        setMessages(mappedMessages);
      } catch (err) {
        console.error("Failed to fetch messages:", err);
        setError("Failed to load chat history.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchMessages();
  }, [receiver, user._id]);

  // --- Real-time Socket Listener ---
  useEffect(() => {
    if (!socket || !receiver?._id) return;

    const handleMessageReceived = (msg) => {
      const isRelevant = (msg.senderId === receiver._id && msg.receiverId === user._id) || 
                         (msg.senderId === user._id && msg.receiverId === receiver._id);

      if (isRelevant) {
        setMessages((prev) => [...prev, {
            id: msg._id,
            text: msg.content,
            isMine: msg.senderId === user._id,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            image: false,
            file: null,
            senderId: msg.senderId
        }]);
      }
    };

    socket.on("messageReceived", handleMessageReceived);

    return () => {
      socket.off("messageReceived", handleMessageReceived);
    };
  }, [socket, receiver, user._id]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);


  const handleSend = async () => {
    if (!input.trim() || !receiver?._id) return;
    
    const tempMessage = {
        id: Date.now(),
        text: input.trim(),
        isMine: true,
        time: "Sending...",
        senderId: user._id
    };
    setMessages((prev) => [...prev, tempMessage]);
    setInput("");

    try {
        socket.emit("sendMessage", { 
            senderId: user._id, 
            receiverId: receiver._id, 
            content: input.trim() 
        });
        
    } catch (err) {
        console.error("Failed to send message:", err);
        setMessages(prev => prev.filter(m => m.id !== tempMessage.id)); 
        setError("Failed to send message. Try again.");
    }
  };


  if (isLoading) {
    return (
        <div className={`flex-1 flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} text-lg`}>
            Loading chat...
        </div>
    );
  }

  if (!receiver) {
    return (
      <div className={`flex-1 flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <div className={`w-32 h-32 ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full flex items-center justify-center mx-auto mb-4`}>
            <MessageCircle className={`w-16 h-16 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
          </div>
          <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Select a chat</h2>
          <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Choose a conversation to start messaging</p>
        </div>
      </div>
    );
  }

  const avatarText = receiver.name?.charAt(0).toUpperCase() || receiver.email?.charAt(0).toUpperCase() || 'U';

  return (
    <div className={`flex-1 flex flex-col ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
      <div className={`px-6 py-4 border-b flex items-center justify-between ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">{avatarText}</div>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
          <div>
            <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{receiver.name || receiver.email}</h3>
            <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Online</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}><Video className="w-5 h-5" /></button>
          <button className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}><Phone className="w-5 h-5" /></button>
          <button className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}><Search className="w-5 h-5" /></button>
          <button className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}><MoreVertical className="w-5 h-5" /></button>
        </div>
      </div>

      {error && (
            <div className="bg-red-100 text-red-700 p-4 border-l-4 border-red-500" role="alert">
                <p>{error}</p>
            </div>
      )}

      <div className={`flex-1 overflow-y-auto p-6 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((msg, index) => (
            <MessageBubble 
              key={msg.id || msg.tempId} 
              message={msg} 
              darkMode={darkMode} 
              showDate={index === 0} 
            />
          ))}
          <div ref={messagesEndRef} /> 
        </div>
      </div>

      <div className={`px-6 py-4 border-t ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}><Paperclip className="w-5 h-5" /></button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Write a message..."
            className={`flex-1 px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-orange-500 ${
              darkMode
                ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600'
                : 'bg-white text-gray-800 placeholder-gray-500 border-gray-300'
            }`}
          />

          <button className={`p-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}><Smile className="w-5 h-5" /></button>

          <button
            onClick={handleSend}
            className="p-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
