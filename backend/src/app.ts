import express from 'express';
import cors from 'cors';
import { requestLoggerMiddleware } from './middlewares/request-logger.middleware';
import { errorMiddleware } from './middlewares/error.middleware';
import { notFoundMiddleware } from './middlewares/not-found.middleware';
import bookingRoutes from './modules/bookings/booking.routes';
import ambulanceRoutes from './modules/ambulances/ambulance.routes';

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestLoggerMiddleware);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/bookings', bookingRoutes);
app.use('/api/ambulances', ambulanceRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
