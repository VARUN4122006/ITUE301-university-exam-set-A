import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import hubRoutes from './routes/hubRoutes.js';
import parcelRoutes from './routes/parcelRoutes.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { registerNotificationListener } from './listeners/notificationListener.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(requestLogger);
app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));

registerNotificationListener();

app.get('/', (_req, res) => {
  res.json({ success: true, message: 'SwiftParcel API is running', apiBaseUrl: '/api/v1' });
});
app.get('/api/v1', (_req, res) => {
  res.json({ success: true, message: 'SwiftParcel API v1 is ready' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

app.use(notFound);
app.use(errorHandler);

connectDB().then(() => {
  const server = app.listen(PORT, () => console.log(`SwiftParcel server running on http://localhost:${PORT}`));
  server.on('error', error => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Stop the existing process or set PORT to another value.`);
    } else {
      console.error('Server startup error:', error.message);
    }
    process.exit(1);
  });
}).catch(error => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
