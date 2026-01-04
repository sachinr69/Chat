import http from "http";
import { Server } from "socket.io";
import app from "./src/app.js";
import Message from "./src/models/Message.js";

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.set("io", io);

io.on("connection", (socket) => {
  console.log("🟢 New client connected:", socket.id);

  socket.on("join", (userId) => {
    socket.join(userId);
    console.log(`👤 User ${userId} joined their private room`);
  });

  // Handle sending messages through Socket.io
  socket.on("sendMessage", async ({ senderId, receiverId, content }) => {
    const message = await Message.create({ senderId, receiverId, content });

    // Send message to sender and receiver rooms only
    io.to(senderId).emit("messageReceived", message);
    io.to(receiverId).emit("messageReceived", message);
  });

  socket.on("disconnect", () => {
    console.log("🔴 Client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
