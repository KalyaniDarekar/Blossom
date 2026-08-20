import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();
router.use(authenticate);

// GET /api/salon — get current salon
router.get('/', async (req: AuthRequest, res: Response) => {
  const salon = await prisma.salon.findUnique({ where: { id: req.user!.salonId } });
  if (!salon) { res.status(404).json({ error: 'Salon not found' }); return; }
  res.json({ data: salon });
});

// PATCH /api/salon — update salon info
router.patch('/', async (req: AuthRequest, res: Response) => {
  const { name, address, phone, email, logoUrl } = req.body as {
    name?: string; address?: string; phone?: string; email?: string; logoUrl?: string;
  };
  const salon = await prisma.salon.update({
    where: { id: req.user!.salonId },
    data: { name, address, phone, email, logoUrl },
  });
  res.json({ data: salon });
});

export default router;
