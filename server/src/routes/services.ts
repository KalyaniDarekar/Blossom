import { Router, Response } from 'express';
import { z } from 'zod';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();
router.use(authenticate);

const serviceSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  durationMins: z.number().int().min(5).default(30),
  price: z.number().min(0),
  category: z.string().optional(),
});

// GET /api/services
router.get('/', async (req: AuthRequest, res: Response) => {
  const services = await prisma.service.findMany({
    where: { salonId: req.user!.salonId, isActive: true },
    orderBy: { name: 'asc' },
  });
  res.json({ data: services });
});

// POST /api/services
router.post('/', async (req: AuthRequest, res: Response) => {
  const body = serviceSchema.parse(req.body);
  const service = await prisma.service.create({
    data: { ...body, salonId: req.user!.salonId },
  });
  res.status(201).json({ data: service });
});

// PATCH /api/services/:id
router.patch('/:id', async (req: AuthRequest, res: Response) => {
  const body = serviceSchema.partial().parse(req.body);
  const service = await prisma.service.update({
    where: { id: req.params['id'], salonId: req.user!.salonId },
    data: body,
  });
  res.json({ data: service });
});

// DELETE /api/services/:id (soft delete)
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  await prisma.service.update({
    where: { id: req.params['id'], salonId: req.user!.salonId },
    data: { isActive: false },
  });
  res.json({ data: { success: true } });
});

export default router;
