const express = require('express');
const http = require('http'); // Import HTTP
const { Server } = require('socket.io'); // Import Socket.io
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');
const corsOptions = require('./config/corsOptions');

// 1. Config & Database Connection
dotenv.config();
connectDB();

// Run Scheduler for Notifications
const runScheduler = require('./utils/scheduler');
runScheduler();

// 2. INITIALIZE APP
const app = express();

// --- CRITICAL FIX START ---
// You were missing this line! You must create the HTTP server using 'app'
const server = http.createServer(app);
// --- CRITICAL FIX END ---

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// 3. Socket.io Logic
io.on('connection', (socket) => {
  console.log(`⚡ User Connected: ${socket.id}`);

  socket.on('join_room', (userId) => {
    socket.join(userId);
    console.log(`User joined room: ${userId}`);
  });

  socket.on('send_query', (data) => {
    socket.to(data.room).emit('receive_query', data);
    console.log(`Query sent to trainer ${data.room} from ${data.data.memberName}`);
  });

  socket.on('disconnect', () => {
    console.log('User Disconnected', socket.id);
  });
});

// 4. Essential Middleware
app.use(helmet());
app.use(cors(corsOptions));
app.use(morgan('dev'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// 5. SAFE ROUTE LOADER FUNCTION
const safeMount = (path, routeFilePath) => {
  try {
    const route = require(routeFilePath);
    if (typeof route === 'function' || (typeof route === 'object' && Object.keys(route).length > 0)) {
      app.use(path, route);
      console.log(`✅ Loaded: ${path}`);
    } else {
      console.log(`⚠️  SKIPPED: ${path} (File exists but exports are empty)`);
    }
  } catch (error) {
    console.log(`❌ FAILED: ${path} -> ${error.message.split('\n')[0]}`);
  }
};

console.log("\n--- MOUNTING ROUTES SAFELY ---");

// 6. Mount Routes
safeMount('/api/auth', './routes/authRoutes');
safeMount('/api/admin', './routes/adminRoutes');
safeMount('/api/users', './routes/users');
safeMount('/api/plans', './routes/planRoutes');
safeMount('/api/subscriptions', './routes/subscriptionRoutes');
safeMount('/api/payments', './routes/paymentRoutes');
safeMount('/api/equipment', './routes/equipmentRoutes');
safeMount('/api/reports', './routes/reportRoutes');
safeMount('/api/inquiries', './routes/inquiryRoutes');
safeMount('/api/notifications', './routes/notificationRoutes');
safeMount('/api/trainers', './routes/trainerRoutes');
safeMount('/api/classes', './routes/classRoutes');
safeMount('/api/services', './routes/serviceRoutes');
safeMount('/api/attendance', './routes/attendance');

console.log("------------------------------\n");

// 7. Root Route
app.get('/', (req, res) => {
  res.send('Gym Management API is Running...');
});

// 8. Error Handling
app.use(errorHandler);

// 9. Start Server
const PORT = process.env.PORT || 5001;

// --- CRITICAL FIX: Use 'server.listen', NOT 'app.listen' ---
server.listen(PORT, () => console.log(`🚀 Server (Express + Socket.io) running on port ${PORT}`));