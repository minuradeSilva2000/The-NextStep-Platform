import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { errorHandler } from './middlewares/errorHandler.js';
import { env } from './config/env.js';
import { pool } from './config/db.js';
import { verifyMailer } from './config/mailer.js';
import { setupSwagger } from './config/swagger.js';
import authRouter from './modules/auth/auth.module.js';
import jobsRouter from './modules/jobs/jobs.routes.js';
import applicationsRouter from './modules/applications/applications.routes.js';
import { quizRoutes } from './modules/quiz/quiz.module.js';
import cvRouter from './modules/cv/cv.module.js';
import usersRouter from './modules/users/users.module.js';
import { openApiSpec } from './docs/openapi.js';
import examRoutes from './modules/exams/exams.module.js';
import noticesRoutes, { startScheduledNoticesPublisher } from './modules/notices/notices.module.js';
import complaintsRouter from './modules/complaints/routes.js';
import freelanceRouter from './modules/freelance/freelance.module.js';
import paymentsRouter from './modules/payments/payments.module.js';
import notificationsRouter from './modules/notifications/notifications.module.js';
import analyticsRouter from './modules/analytics/analytics.module.js';
import appointmentsRouter from './modules/appointments/appointments.module.js';
import campaignsRouter from './modules/campaigns/campaigns.module.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Swagger docs are registered before helmet so the UI is not blocked by strict CSP headers.
setupSwagger(app, openApiSpec as Record<string, unknown>);

// Security & parsing
app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'NextStep API is running',
    timestamp: new Date().toISOString(),
    env: env.NODE_ENV,
  });
});

//http://localhost:5000/api/auth/register-api end
// Module routers
app.use('/api/auth', authRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api', applicationsRouter); // Mixed paths: /jobs/:id/apply and /applications/*
app.use('/api', quizRoutes); // Mixed paths: /jobs/:id/quiz and /quiz/*
app.use('/api/cv', cvRouter);
app.use('/api', usersRouter);
app.use('/api', examRoutes); // Mixed paths: /jobs/:id/exam and /exam/*
app.use('/api', noticesRoutes); // Mixed paths: /notices and /admin/notices/*
app.use('/api/complaints', complaintsRouter);
app.use('/api', freelanceRouter);
app.use('/api', paymentsRouter);
app.use('/api', notificationsRouter);
app.use('/api', analyticsRouter);
app.use('/api', appointmentsRouter);
app.use('/api', campaignsRouter);
// TODO: Add other module routers as they are implemented

startScheduledNoticesPublisher();

// Global error handler (must be last)
app.use(errorHandler);

// eslint-disable-next-line no-console
app.listen(env.PORT, async () => {
  // eslint-disable-next-line no-console
  console.log(`[server] Running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  try {
    const client = await pool.connect();
    // eslint-disable-next-line no-console
    console.log(`[database] Connected to Neon PostgreSQL — branch: ${env.NEON_BRANCH}`);
    client.release();
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[database] Failed to connect to database:', (err as Error).message);
  }

  try {
    await verifyMailer();
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[mailer] Gmail SMTP not ready:', (err as Error).message);
  }
});

export default app;
