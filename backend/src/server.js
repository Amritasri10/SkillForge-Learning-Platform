
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import http from 'http';
import { Server } from 'socket.io';

// DATABASE
import connectDB from './config/db.js';

// ROUTES
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import courseRoutes from './routes/course.routes.js';
import batchRoutes from './routes/batch.routes.js';
import liveRoutes from './routes/live.routes.js';
import videoRoutes from './routes/video.routes.js';
import notesRoutes from './routes/notes.routes.js';
import testRoutes from './routes/test.routes.js';
import doubtRoutes from './routes/doubt.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import bannerRoutes from './routes/banner.routes.js';
import categoryRoutes from './routes/category.routes.js';

// SOCKET
import liveClassSocket from './socket/liveClass.js';

dotenv.config();



// ======================
// APP INIT
// ======================

const app = express();

const server = http.createServer(app);



// ======================
// DATABASE
// ======================

connectDB();



// ======================
// CORS
// ======================

// ======================
// CORS
// ======================

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://192.168.137.1:5173',

  // FRONTEND URL
  'https://technosavvys.netlify.app',
];

const corsOptions = {

  origin: (origin, callback) => {

    // RENDER LOGS ME DIKHEGA
    console.log('🌍 Incoming Origin =>', origin);

    // Postman / Mobile Apps
    if (!origin) {

      console.log('✅ Allowed Request Without Origin');

      return callback(null, true);
    }

    // Allowed Origins
    if (allowedOrigins.includes(origin)) {

      console.log('✅ CORS Allowed =>', origin);

      callback(null, true);

    } else {

      console.log('❌ CORS Blocked =>', origin);

      callback(new Error('CORS Not Allowed'));
    }
  },

  credentials: true,

  methods: [
    'GET',
    'POST',
    'PUT',
    'DELETE',
    'PATCH',
    'OPTIONS',
  ],

  allowedHeaders: [
    'Content-Type',
    'Authorization',
  ],
};

app.use(cors(corsOptions));

// IMPORTANT
app.options('*', cors(corsOptions));


// ======================
// SOCKET.IO
// ======================

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.set('io', io);

liveClassSocket(io);



// ======================
// SECURITY
// ======================

app.use(helmet());



// ======================
// LOGGER
// ======================

app.use(morgan('dev'));



// ======================
// BODY PARSER
// ======================

app.use(express.json({ limit: '20mb' }));

app.use(
  express.urlencoded({
    extended: true,
    limit: '20mb',
  })
);



// ======================
// RATE LIMITER
// ======================

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,

  message: {
    success: false,
    message: 'Too many requests',
  },
});

app.use('/api', limiter);



// ======================
// ROUTES
// ======================

app.use('/api/auth', authRoutes);

app.use('/api/users', userRoutes);

app.use('/api/courses', courseRoutes);

app.use('/api/batches', batchRoutes);

app.use('/api/live', liveRoutes);

app.use('/api/videos', videoRoutes);

app.use('/api/notes', notesRoutes);

app.use('/api/tests', testRoutes);

app.use('/api/doubts', doubtRoutes);

app.use('/api/payments', paymentRoutes);

app.use('/api/notifications', notificationRoutes);

app.use('/api/dashboard', dashboardRoutes);

app.use('/api/banners', bannerRoutes);

app.use('/api/categories', categoryRoutes);



// ======================
// HEALTH ROUTE
// ======================

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🚀 Technosavvys API Running',
  });
});



// ======================
// 404 HANDLER
// ======================

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route Not Found',
  });
});



// ======================
// GLOBAL ERROR HANDLER
// ======================

app.use((err, req, res, next) => {

  console.error('❌ ERROR:', err);

  res.status(err.status || 500).json({

    success: false,

    message:
      err.message || 'Internal Server Error',

  });
});



// ======================
// SERVER START
// ======================

const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {

  console.log(
    `🚀 Server Running On Port ${PORT}`
  );

});

