import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();

// Enable JSON body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure CORS options
const corsOptions = {
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With'],
  exposedHeaders: ['Content-Type', 'Authorization'],
  preflightContinue: false,
  optionsSuccessStatus: 204,
  maxAge: 86400
};

// Apply CORS middleware
app.use(cors(corsOptions));

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH']
  },
  allowEIO3: true,
  transports: ['websocket', 'polling']
});

// Store active rooms
const activeRooms = new Map();

// In-memory doctor list
let doctors = [];

// GET all doctors
app.get('/api/medical/doctors', (req, res) => {
  res.json(doctors);
});

// POST a new doctor
app.post('/api/medical/doctors', (req, res) => {
  const doctor = req.body;
  doctor.id = Date.now().toString(); // simple unique id
  doctors.push(doctor);
  res.status(201).json(doctor);
});

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // When a doctor creates a room
  socket.on('createRoom', ({ roomId }) => {
    console.log(`Room created: ${roomId} by ${socket.id}`);
    
    // Join the room
    socket.join(roomId);
    
    // Store room info
    activeRooms.set(roomId, {
      creator: socket.id,
      participants: [socket.id]
    });
  });
  
  // When a patient joins a room
  socket.on('joinRoom', ({ roomId }) => {
    console.log(`User ${socket.id} joining room: ${roomId}`);
    
    // Join the room
    socket.join(roomId);
    
    // Update room participants
    if (activeRooms.has(roomId)) {
      const room = activeRooms.get(roomId);
      room.participants.push(socket.id);
      activeRooms.set(roomId, room);
      
      // Notify the room creator that a user has joined
      socket.to(roomId).emit('userJoined');
    } else {
      console.log(`Room ${roomId} does not exist`);
    }
  });
  
  // When a user initiates a call
  socket.on('callUser', ({ roomId, signalData }) => {
    console.log(`Call initiated in room ${roomId}`);
    
    // Send signal to the other user in the room
    socket.to(roomId).emit('callUser', { signal: signalData });
  });
  
  // When a user answers a call
  socket.on('answerCall', ({ roomId, signal }) => {
    console.log(`Call answered in room ${roomId}`);
    
    // Send the answer signal to the other user in the room
    socket.to(roomId).emit('callAccepted', { signal });
  });
  
  // When a user sends a chat message
  socket.on('sendMessage', ({ roomId, message }) => {
    console.log(`Message sent in room ${roomId}`);
    
    // Broadcast the message to the other user in the room
    socket.to(roomId).emit('receiveMessage', message);
  });
  
  // When a user ends the call
  socket.on('endCall', ({ roomId }) => {
    console.log(`Call ended in room ${roomId}`);
    
    // Notify the other user that the call has ended
    socket.to(roomId).emit('callEnded');
  });
  
  // When a user leaves a room
  socket.on('leaveRoom', ({ roomId }) => {
    handleUserLeaving(socket.id, roomId);
  });
  
  // When a user disconnects
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    // Find all rooms the user is in and handle leaving
    activeRooms.forEach((room, roomId) => {
      if (room.participants.includes(socket.id)) {
        handleUserLeaving(socket.id, roomId);
      }
    });
  });
  
  // Helper function to handle a user leaving a room
  function handleUserLeaving(userId, roomId) {
    console.log(`User ${userId} leaving room ${roomId}`);
    
    if (activeRooms.has(roomId)) {
      const room = activeRooms.get(roomId);
      
      // Remove user from participants
      room.participants = room.participants.filter(id => id !== userId);
      
      // If room is empty, delete it
      if (room.participants.length === 0) {
        activeRooms.delete(roomId);
        console.log(`Room ${roomId} deleted (empty)`);
      } else {
        activeRooms.set(roomId, room);
        
        // Notify other participants that user has left
        io.to(roomId).emit('userLeft');
      }
    }
  }
});

// Start the server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Signaling server running on port ${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please use a different port.`);
    process.exit(1);
  } else {
    console.error('Server error:', err);
  }
});