const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const { MongoMemoryServer } = require('mongodb-memory-server');
require('dotenv').config();

const expertRoutes = require('./routes/expertRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const Expert = require('./models/Expert');
const Booking = require('./models/Booking');

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: '*', // For dev
    methods: ['GET', 'POST', 'PATCH']
  }
});

// Make io accessible in routes
app.set('io', io);

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/experts', expertRoutes);
app.use('/bookings', bookingRoutes);

const PORT = process.env.PORT || 5001;

// MongoDB Connection & Server Start
const startServer = async () => {
  try {
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    
    await mongoose.connect(mongoUri);
    console.log('Connected to In-Memory MongoDB');

    // Seed Data if empty
    const count = await Expert.countDocuments();
    if (count === 0) {
      console.log('Seeding database with initial experts...');
      const experts = [
        { name: 'Dr. Alice Smith', category: 'Medical', experience: 10, rating: 4.8 },
        { name: 'Bob Johnson', category: 'Finance', experience: 15, rating: 4.9 },
        { name: 'Carol Williams', category: 'Technology', experience: 8, rating: 4.5 },
        { name: 'David Brown', category: 'Legal', experience: 20, rating: 4.7 },
        { name: 'Eve Davis', category: 'Fitness', experience: 5, rating: 4.6 },
      ];
      await Expert.insertMany(experts);
      console.log('Database seeded successfully!');
    }

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
  }
};

startServer();
