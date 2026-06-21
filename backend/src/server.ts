import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

const currentDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();
const envPath = fs.existsSync(path.join(currentDir, '.env'))
  ? path.join(currentDir, '.env')
  : path.join(currentDir, '../.env');

dotenv.config({ path: envPath, override: true });

import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

// Import configurations
import { connectDB } from './config/db.js';

// Import routes
import authRoutes from './routes/authRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

// Import middleware
import { errorHandler } from './middleware/errorHandler.js';

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS setup
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);

// 2. Global body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Cookie parser
app.use(cookieParser());

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.send('Art of the Chain Backend API is running.');
});

// Global Error Handler (must be registered last)
app.use(errorHandler as any);

// Start server
app.listen(PORT, () => {
  console.log(`[server]: Server is running at http://localhost:${PORT}`);
});
