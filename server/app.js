import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { connectDB, getDbStatus } from './config/db.js';
import { seedDatabaseIfEmpty } from './services/seedData.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import medicalRoutes from './routes/medicalRoutes.js';
import facilityRoutes from './routes/facilityRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = new Set(
  [env.clientUrl, 'http://localhost:5173', 'http://localhost:4173'].filter(Boolean)
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin) || origin.endsWith('.vercel.app')) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '4mb' }));
app.use(express.urlencoded({ extended: true, limit: '4mb' }));

// Global API rate limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.nodeEnv === 'test',
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
  skip: () => env.nodeEnv === 'test',
});

app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter);

// Ensure DB connection & demo seed on serverless or local requests
let seededOnce = false;
app.use('/api', async (_req, _res, next) => {
  try {
    await connectDB();
    if (!seededOnce && env.nodeEnv !== 'test') {
      await seedDatabaseIfEmpty();
      seededOnce = true;
    }
    next();
  } catch (err) {
    next(err);
  }
});

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'HealthCare+ API',
    status: 'ok',
    database: getDbStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', authRoutes);
app.use('/api', doctorRoutes);
app.use('/api', appointmentRoutes);
app.use('/api', medicalRoutes);
app.use('/api', facilityRoutes);
app.use('/api', notificationRoutes);
app.use('/api', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
