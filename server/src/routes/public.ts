import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { startOfDay, endOfDay, parseISO, addMinutes, isBefore, isAfter, format } from 'date-fns';

const router = Router();

// GET /api/public/salon/:id
router.get('/salon/:id', async (req: Request, res: Response) => {
  try {
    const salon = await prisma.salon.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        name: true,
        logoUrl: true,
        address: true,
        phone: true,
        services: { where: { isActive: true } },
        staff: { where: { isActive: true }, select: { id: true, name: true, avatarUrl: true, role: true } },
      },
    });

    if (!salon) return res.status(404).json({ error: 'Salon not found' });
    res.json({ data: salon });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/public/salon/:id/availability
router.get('/salon/:id/availability', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { date, serviceId, staffId } = req.query as { date?: string; serviceId?: string; staffId?: string };
    if (!date || !serviceId) return res.status(400).json({ error: 'date and serviceId required' });

    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) return res.status(404).json({ error: 'Service not found' });
    const durationMins = service.durationMins;

    const targetDate = parseISO(date);
    const dayOfWeek = format(targetDate, 'E').toLowerCase();

    const staffQuery = staffId ? { id: staffId } : { salonId: id, isActive: true };
    const staffMembers = await prisma.staff.findMany({ where: staffQuery });

    if (!staffMembers.length) return res.json({ data: [] });

    const appointments = await prisma.appointment.findMany({
      where: {
        staffId: { in: staffMembers.map(s => s.id) },
        startsAt: { gte: startOfDay(targetDate), lte: endOfDay(targetDate) },
        status: { notIn: ['CANCELLED', 'NO_SHOW'] },
      },
    });

    const availableSlots: { time: string; staffId: string }[] = [];

    for (const staff of staffMembers) {
      let startHour = 9;
      let endHour = 18;
      
      const wh = (staff.workingHours as any)?.[dayOfWeek];
      if (wh && wh.start && wh.end) {
        startHour = parseInt(wh.start.split(':')[0], 10);
        endHour = parseInt(wh.end.split(':')[0], 10);
      }

      for (let h = startHour; h < endHour; h++) {
        for (let m of [0, 30]) {
          const slotStart = new Date(targetDate);
          slotStart.setHours(h, m, 0, 0);
          const slotEnd = addMinutes(slotStart, durationMins);

          if (isBefore(slotStart, new Date())) continue;
          if (slotEnd.getHours() > endHour || (slotEnd.getHours() === endHour && slotEnd.getMinutes() > 0)) continue;

          const hasOverlap = appointments.some(appt => {
            if (appt.staffId !== staff.id) return false;
            return isBefore(slotStart, appt.endsAt) && isAfter(slotEnd, appt.startsAt);
          });

          if (!hasOverlap) {
            availableSlots.push({ time: format(slotStart, 'HH:mm'), staffId: staff.id });
          }
        }
      }
    }

    const uniqueSlotsMap = new Map<string, string>();
    for (const slot of availableSlots) {
      if (!uniqueSlotsMap.has(slot.time)) {
        uniqueSlotsMap.set(slot.time, slot.staffId);
      }
    }

    const finalSlots = Array.from(uniqueSlotsMap.entries())
      .map(([time, sId]) => ({ time, staffId: sId }))
      .sort((a, b) => a.time.localeCompare(b.time));

    res.json({ data: finalSlots });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to get availability' });
  }
});

// POST /api/public/salon/:id/book
router.post('/salon/:id/book', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { serviceId, staffId, date, time, customerName, customerPhone, customerEmail } = req.body;

    const targetDate = parseISO(date);
    const [hours, minutes] = time.split(':').map(Number);
    targetDate.setHours(hours, minutes, 0, 0);

    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) return res.status(404).json({ error: 'Service not found' });

    const endsAt = addMinutes(targetDate, service.durationMins);

    let customer = await prisma.customer.findFirst({
      where: {
        salonId: id,
        OR: [{ phone: customerPhone }, { email: customerEmail }],
      },
    });

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          salonId: id,
          name: customerName,
          phone: customerPhone,
          email: customerEmail,
        },
      });
    }

    const appointment = await prisma.appointment.create({
      data: {
        salonId: id,
        customerId: customer.id,
        staffId,
        serviceId,
        startsAt: targetDate,
        endsAt,
        status: 'SCHEDULED',
      },
    });

    res.json({ data: appointment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to book appointment' });
  }
});

export default router;
