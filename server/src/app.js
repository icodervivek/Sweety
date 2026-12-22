import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { prisma } from './prisma.js';
import { AppError, asyncHandler, errorHandler } from './errors.js';
import { loginUser, publicUser, registerUser, requireAuth } from './auth.js';
import { createReadingService } from './readings.js';
import { createReportService } from './reports.js';

export function createApp({ db = prisma } = {}) {
  const app = express();
  const readingService = createReadingService(db);
  const reportService = createReportService(db);
  const allowedOrigins = new Set([config.clientOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173']);
  app.use(cors({ origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)) }));
  app.use(express.json());
  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  app.post('/api/auth/register', asyncHandler(async (req, res) => res.status(201).json({ user: await registerUser(db, req.body) })));
  app.post('/api/auth/login', asyncHandler(async (req, res) => res.json(await loginUser(db, req.body))));
  app.get('/api/auth/me', requireAuth, asyncHandler(async (req, res) => {
    const user = await db.user.findUnique({ where: { id: req.userId } });
    if (!user) throw new AppError(401, 'Authentication required.');
    res.json({ user: publicUser(user) });
  }));

  app.use('/api/readings', requireAuth);
  app.get('/api/readings', asyncHandler(async (req, res) => {
    const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
    if (hasPagination) return res.json(await readingService.listPage(req.userId, req.query.from, req.query.to, req.query.page, req.query.limit));
    return res.json({ readings: await readingService.list(req.userId, req.query.from, req.query.to) });
  }));
  app.post('/api/readings', asyncHandler(async (req, res) => res.status(201).json({ reading: await readingService.create(req.userId, req.body) })));
  app.patch('/api/readings/:id', asyncHandler(async (req, res) => res.json({ reading: await readingService.update(req.userId, req.params.id, req.body) })));
  app.delete('/api/readings/:id', asyncHandler(async (req, res) => { await readingService.remove(req.userId, req.params.id); res.status(204).send(); }));

  app.get('/api/reports/:type', requireAuth, asyncHandler(async (req, res) => res.json(await reportService(req.userId, req.params.type, req.query.date))));
  app.use(errorHandler);
  return app;
}
