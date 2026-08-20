import { Router, Response } from 'express';
import { z } from 'zod';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();
router.use(authenticate);

const customerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  notes: z.string().optional(),
  avatarUrl: z.string().optional(),
});

// GET /api/customers
router.get('/', async (req: AuthRequest, res: Response) => {
  const { search } = req.query;
  const customers = await prisma.customer.findMany({
    where: {
      salonId: req.user!.salonId,
      ...(search
        ? {
            OR: [
              { name: { contains: String(search), mode: 'insensitive' } },
              { phone: { contains: String(search) } },
              { email: { contains: String(search), mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: { visitPattern: true },
    orderBy: { name: 'asc' },
  });
  res.json({ data: customers });
});

// GET /api/customers/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const customer = await prisma.customer.findFirst({
    where: { id: req.params['id'], salonId: req.user!.salonId },
    include: {
      visitPattern: true,
      appointments: {
        include: { service: true, staff: true, invoice: true },
        orderBy: { startsAt: 'desc' },
        take: 20,
      },
    },
  });
  if (!customer) { res.status(404).json({ error: 'Customer not found' }); return; }
  res.json({ data: customer });
});

// POST /api/customers
router.post('/', async (req: AuthRequest, res: Response) => {
  const body = customerSchema.parse(req.body);
  const customer = await prisma.customer.create({
    data: {
      ...body,
      salonId: req.user!.salonId,
      visitPattern: { create: { totalVisits: 0, totalRevenue: 0, riskScore: 0 } },
    },
    include: { visitPattern: true },
  });
  res.status(201).json({ data: customer });
});

// PATCH /api/customers/:id
router.patch('/:id', async (req: AuthRequest, res: Response) => {
  const body = customerSchema.partial().parse(req.body);
  const customer = await prisma.customer.update({
    where: { id: req.params['id'], salonId: req.user!.salonId },
    data: body,
    include: { visitPattern: true },
  });
  res.json({ data: customer });
});

export default router;
