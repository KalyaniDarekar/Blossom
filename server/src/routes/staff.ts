import { Router, Response } from 'express';
import { z } from 'zod';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();
router.use(authenticate);

const staffSchema = z.object({
  name: z.string().min(1),
  role: z.enum(['OWNER', 'RECEPTIONIST', 'STYLIST']).default('STYLIST'),
  phone: z.string().optional(),
  avatarUrl: z.string().optional(),
  color: z.string().default('#c9a84c'),
  workingHours: z.record(z.object({ start: z.string(), end: z.string() })).default({}),
});

// GET /api/staff
router.get('/', async (req: AuthRequest, res: Response) => {
  const staff = await prisma.staff.findMany({
    where: { salonId: req.user!.salonId, isActive: true },
    orderBy: { name: 'asc' },
  });
  res.json({ data: staff });
});

// POST /api/staff
router.post('/', async (req: AuthRequest, res: Response) => {
  const body = staffSchema.parse(req.body);
  const member = await prisma.staff.create({
    data: { ...body, salonId: req.user!.salonId },
  });
  res.status(201).json({ data: member });
});

// PATCH /api/staff/:id
router.patch('/:id', async (req: AuthRequest, res: Response) => {
  const body = staffSchema.partial().parse(req.body);
  const member = await prisma.staff.update({
    where: { id: req.params['id'], salonId: req.user!.salonId },
    data: body,
  });
  res.json({ data: member });
});

// DELETE /api/staff/:id (soft delete)
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  await prisma.staff.update({
    where: { id: req.params['id'], salonId: req.user!.salonId },
    data: { isActive: false },
  });
  res.json({ data: { success: true } });
});

export default router;
