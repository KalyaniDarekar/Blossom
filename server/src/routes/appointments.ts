import { Router, Response } from 'express';
import { z } from 'zod';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { updateVisitPattern } from '../services/visitPattern.service';

const router = Router();
router.use(authenticate);

const createSchema = z.object({
  startsAt: z.string().datetime(),
  customerId: z.string(),
  staffId: z.string(),
  serviceId: z.string(),
  isWalkIn: z.boolean().default(false),
  notes: z.string().optional(),
});

// GET /api/appointments?from=ISO&to=ISO&staffId=
router.get('/', async (req: AuthRequest, res: Response) => {
  const { from, to, staffId } = req.query;
  const appointments = await prisma.appointment.findMany({
    where: {
      salonId: req.user!.salonId,
      ...(from && to
        ? { startsAt: { gte: new Date(String(from)), lte: new Date(String(to)) } }
        : {}),
      ...(staffId ? { staffId: String(staffId) } : {}),
    },
    include: {
      customer: { include: { visitPattern: true } },
      staff: true,
      service: true,
      invoice: true,
    },
    orderBy: { startsAt: 'asc' },
  });
  res.json({ data: appointments });
});

// GET /api/appointments/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const appt = await prisma.appointment.findFirst({
    where: { id: req.params['id'], salonId: req.user!.salonId },
    include: { customer: true, staff: true, service: true, invoice: true },
  });
  if (!appt) { res.status(404).json({ error: 'Appointment not found' }); return; }
  res.json({ data: appt });
});

// POST /api/appointments
router.post('/', async (req: AuthRequest, res: Response) => {
  const body = createSchema.parse(req.body);
  const service = await prisma.service.findUnique({ where: { id: body.serviceId } });
  if (!service) { res.status(404).json({ error: 'Service not found' }); return; }

  const startsAt = new Date(body.startsAt);
  const endsAt = new Date(startsAt.getTime() + service.durationMins * 60 * 1000);

  const appt = await prisma.appointment.create({
    data: {
      startsAt,
      endsAt,
      customerId: body.customerId,
      staffId: body.staffId,
      serviceId: body.serviceId,
      salonId: req.user!.salonId,
      isWalkIn: body.isWalkIn,
      notes: body.notes,
    },
    include: { customer: true, staff: true, service: true },
  });
  res.status(201).json({ data: appt });
});

// PATCH /api/appointments/:id/status
router.patch('/:id/status', async (req: AuthRequest, res: Response) => {
  const { status } = req.body as { status: string };
  const appt = await prisma.appointment.update({
    where: { id: req.params['id'], salonId: req.user!.salonId },
    data: { status: status as any },
    include: { customer: true, service: true },
  });

  // If completed, update visit pattern
  if (status === 'COMPLETED') {
    await updateVisitPattern(appt.customerId, appt.salonId);
  }

  res.json({ data: appt });
});

// PATCH /api/appointments/:id/reschedule
router.patch('/:id/reschedule', async (req: AuthRequest, res: Response) => {
  const { startsAt, staffId } = req.body as { startsAt: string; staffId?: string };
  const existing = await prisma.appointment.findFirst({
    where: { id: req.params['id'], salonId: req.user!.salonId },
    include: { service: true },
  });
  if (!existing) { res.status(404).json({ error: 'Not found' }); return; }

  const newStart = new Date(startsAt);
  const newEnd = new Date(newStart.getTime() + existing.service.durationMins * 60 * 1000);

  const appt = await prisma.appointment.update({
    where: { id: req.params['id'] },
    data: { startsAt: newStart, endsAt: newEnd, ...(staffId ? { staffId } : {}) },
    include: { customer: true, staff: true, service: true },
  });
  res.json({ data: appt });
});

// DELETE /api/appointments/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  await prisma.appointment.update({
    where: { id: req.params['id'], salonId: req.user!.salonId },
    data: { status: 'CANCELLED' },
  });
  res.json({ data: { success: true } });
});

export default router;
