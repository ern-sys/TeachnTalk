const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Store rooms and their participants
const rooms = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join a room
  socket.on('join-room', (roomId, userId, userName) => {
    socket.join(roomId);
    
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Map());
    }
    
    const room = rooms.get(roomId);
    room.set(socket.id, { userId, userName, socketId: socket.id });
    
    // Notify others in the room
    socket.to(roomId).emit('user-joined', {
      userId,
      userName,
      socketId: socket.id
    });
    
    // Send list of existing users to the new user
    const existingUsers = Array.from(room.values())
      .filter(user => user.socketId !== socket.id)
      .map(user => ({
        userId: user.userId,
        userName: user.userName,
        socketId: user.socketId
      }));
    
    socket.emit('existing-users', existingUsers);
    
    // Broadcast updated participant count
    io.to(roomId).emit('participant-count', room.size);
    
    console.log(`User ${userName} (${userId}) joined room ${roomId}`);
  });

  // WebRTC signaling
  socket.on('offer', (data) => {
    socket.to(data.target).emit('offer', {
      offer: data.offer,
      sender: socket.id
    });
  });

  socket.on('answer', (data) => {
    socket.to(data.target).emit('answer', {
      answer: data.answer,
      sender: socket.id
    });
  });

  socket.on('ice-candidate', (data) => {
    socket.to(data.target).emit('ice-candidate', {
      candidate: data.candidate,
      sender: socket.id
    });
  });

  // Chat messages
  socket.on('chat-message', (data) => {
    const roomId = Array.from(socket.rooms)[1]; // Get the room ID
    if (roomId) {
      io.to(roomId).emit('chat-message', {
        message: data.message,
        userName: data.userName,
        userId: data.userId,
        timestamp: new Date().toISOString()
      });
    }
  });

  // User actions (mute, video toggle, etc.)
  socket.on('user-action', (data) => {
    const roomId = Array.from(socket.rooms)[1];
    if (roomId) {
      socket.to(roomId).emit('user-action', {
        socketId: socket.id,
        action: data.action,
        value: data.value
      });
    }
  });

  // Screen sharing
  socket.on('screen-share-start', () => {
    const roomId = Array.from(socket.rooms)[1];
    if (roomId) {
      socket.to(roomId).emit('screen-share-start', {
        socketId: socket.id
      });
    }
  });

  socket.on('screen-share-stop', () => {
    const roomId = Array.from(socket.rooms)[1];
    if (roomId) {
      socket.to(roomId).emit('screen-share-stop', {
        socketId: socket.id
      });
    }
  });

  // File sharing
  socket.on('share-file', (data) => {
    const roomId = Array.from(socket.rooms)[1];
    if (roomId) {
      socket.to(roomId).emit('file-shared', {
        file: data.file,
        sender: socket.id
      });
    }
  });

  // Whiteboard drawing
  socket.on('whiteboard-draw', (data) => {
    const roomId = Array.from(socket.rooms)[1];
    if (roomId) {
      socket.to(roomId).emit('whiteboard-draw', {
        drawing: data.drawing,
        page: data.page,
        sender: socket.id
      });
    }
  });

  socket.on('whiteboard-clear', (data) => {
    const roomId = Array.from(socket.rooms)[1];
    if (roomId) {
      socket.to(roomId).emit('whiteboard-clear', {
        page: data.page,
        sender: socket.id
      });
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    // Remove user from all rooms
    rooms.forEach((room, roomId) => {
      if (room.has(socket.id)) {
        const user = room.get(socket.id);
        room.delete(socket.id);
        
        // Notify others in the room
        io.to(roomId).emit('user-left', {
          socketId: socket.id,
          userId: user.userId,
          userName: user.userName
        });
        
        // Broadcast updated participant count
        io.to(roomId).emit('participant-count', room.size);
        
        // Clean up empty rooms
        if (room.size === 0) {
          rooms.delete(roomId);
        }
      }
    });
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

