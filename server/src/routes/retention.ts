import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { generateRetentionMessage } from '../services/ai.service';
import { refreshAllVisitPatterns } from '../services/visitPattern.service';

const router = Router();
router.use(authenticate);

// GET /api/retention/at-risk — list at-risk customers ranked by revenue
router.get('/at-risk', async (req: AuthRequest, res: Response) => {
  // Refresh patterns first
  await refreshAllVisitPatterns(req.user!.salonId);

  const patterns = await prisma.visitPattern.findMany({
    where: {
      customer: { salonId: req.user!.salonId },
      riskScore: { gt: 0.3 }, // only show meaningful risk
      avgReturnDays: { not: null },
    },
    include: {
      customer: true,
    },
    orderBy: [{ riskScore: 'desc' }, { totalRevenue: 'desc' }],
  });

  // Get recent stylist for each customer
  const enriched = await Promise.all(
    patterns.map(async (p) => {
      const lastAppt = await prisma.appointment.findFirst({
        where: { customerId: p.customerId, status: 'COMPLETED' },
        orderBy: { startsAt: 'desc' },
        include: { staff: true, service: true },
      });
      return {
        customer: p.customer,
        visitPattern: p,
        lastService: lastAppt?.service?.name ?? 'hair service',
        lastStylist: lastAppt?.staff?.name ?? 'your stylist',
        revenueAtRisk: Number(p.totalRevenue) * 0.25, // estimated future revenue
      };
    })
  );

  // Summary
  const totalRevenueAtRisk = enriched.reduce((s, e) => s + e.revenueAtRisk, 0);

  res.json({
    data: {
      atRisk: enriched,
      summary: {
        count: enriched.length,
        totalRevenueAtRisk: Math.round(totalRevenueAtRisk),
      },
    },
  });
});

// POST /api/retention/generate-message
router.post('/generate-message', async (req: AuthRequest, res: Response) => {
  const { customerId, channel = 'whatsapp' } = req.body as {
    customerId: string;
    channel?: 'whatsapp' | 'sms' | 'email';
  };

  const customer = await prisma.customer.findFirst({
    where: { id: customerId, salonId: req.user!.salonId },
    include: { visitPattern: true },
  });
  if (!customer) { res.status(404).json({ error: 'Customer not found' }); return; }

  const lastAppt = await prisma.appointment.findFirst({
    where: { customerId, status: 'COMPLETED' },
    orderBy: { startsAt: 'desc' },
    include: { staff: true, service: true },
  });

  const salon = await prisma.salon.findUnique({ where: { id: req.user!.salonId } });

  const message = await generateRetentionMessage({
    customerName: customer.name,
    lastService: lastAppt?.service?.name ?? 'your last treatment',
    stylistName: lastAppt?.staff?.name ?? 'your stylist',
    daysSince: customer.visitPattern?.daysOverdue ?? 0,
    salonName: salon?.name ?? 'our salon',
    channel,
  });

  res.json({ data: { message, channel, customerId } });
});

export default router;
