import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();
router.use(authenticate);

// GET /api/analytics/dashboard
router.get('/dashboard', async (req: AuthRequest, res: Response) => {
  const salonId = req.user!.salonId;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(todayStart.getTime() - 6 * 24 * 60 * 60 * 1000);

  const [todayAppts, weekAppts, noShowCount, atRiskCount, revenueData] = await Promise.all([
    prisma.appointment.count({ where: { salonId, startsAt: { gte: todayStart }, status: { not: 'CANCELLED' } } }),
    prisma.appointment.count({ where: { salonId, startsAt: { gte: weekStart }, status: { not: 'CANCELLED' } } }),
    prisma.appointment.count({ where: { salonId, startsAt: { gte: weekStart }, status: 'NO_SHOW' } }),
    prisma.visitPattern.count({ where: { customer: { salonId }, riskScore: { gt: 0.3 }, avgReturnDays: { not: null } } }),
    prisma.invoice.aggregate({
      where: { salonId, status: 'PAID', createdAt: { gte: weekStart } },
      _sum: { grandTotal: true },
    }),
  ]);

  const todayRevenue = await prisma.invoice.aggregate({
    where: { salonId, status: 'PAID', createdAt: { gte: todayStart } },
    _sum: { grandTotal: true },
  });

  const weekTotal = Number(revenueData._sum.grandTotal ?? 0);
  const todayTotal = Number(todayRevenue._sum.grandTotal ?? 0);
  const noShowRate = weekAppts > 0 ? Math.round((noShowCount / weekAppts) * 100) : 0;

  const atRiskRevenue = await prisma.visitPattern.aggregate({
    where: { customer: { salonId }, riskScore: { gt: 0.3 }, avgReturnDays: { not: null } },
    _sum: { totalRevenue: true },
  });

  res.json({
    data: {
      todayRevenue: todayTotal,
      weekRevenue: weekTotal,
      todayAppointments: todayAppts,
      weekAppointments: weekAppts,
      noShowRate,
      atRiskCount,
      revenueAtRisk: Math.round(Number(atRiskRevenue._sum.totalRevenue ?? 0) * 0.25),
    },
  });
});

// GET /api/analytics/revenue?days=30
router.get('/revenue', async (req: AuthRequest, res: Response) => {
  const days = Math.min(90, parseInt(String(req.query['days'] ?? '30')));
  const salonId = req.user!.salonId;
  const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const invoices = await prisma.invoice.findMany({
    where: { salonId, status: 'PAID', createdAt: { gte: from } },
    select: { grandTotal: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  });

  // Group by date
  const byDate: Record<string, { revenue: number; appointments: number }> = {};
  for (const inv of invoices) {
    const d = inv.createdAt.toISOString().slice(0, 10);
    if (!byDate[d]) byDate[d] = { revenue: 0, appointments: 0 };
    byDate[d]!.revenue += Number(inv.grandTotal);
    byDate[d]!.appointments++;
  }

  const result = Object.entries(byDate).map(([date, v]) => ({
    date,
    revenue: Math.round(v.revenue),
    appointments: v.appointments,
  }));

  res.json({ data: result });
});

export default router;
