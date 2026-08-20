import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRouter from './routes/auth';
import salonRouter from './routes/salon';
import staffRouter from './routes/staff';
import servicesRouter from './routes/services';
import customersRouter from './routes/customers';
import appointmentsRouter from './routes/appointments';
import invoicesRouter from './routes/invoices';
import retentionRouter from './routes/retention';
import analyticsRouter from './routes/analytics';
import subscriptionRouter from './routes/subscription';
import publicRouter from './routes/public';

const app = express();
const PORT = process.env.PORT ?? 4000;

// ─── Middleware ───────────────────────────
app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL ?? 'http://localhost:3001',
      'http://localhost:3000',
    ],
    credentials: true,
  })
);
app.use(express.json());

// ─── Health check ─────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Routes ───────────────────────────────
app.use('/api/auth', authRouter);
app.use('/api/salon', salonRouter);
app.use('/api/staff', staffRouter);
app.use('/api/services', servicesRouter);
app.use('/api/customers', customersRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/retention', retentionRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/subscription', subscriptionRouter);
app.use('/api/public', publicRouter);

// ─── Error handler ────────────────────────
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err);
    res.status(500).json({ error: err.message ?? 'Internal server error' });
  }
);

app.listen(PORT, () => {
  console.log(`🌸 Blossom API running on http://localhost:${PORT}`);
});

export default app;
