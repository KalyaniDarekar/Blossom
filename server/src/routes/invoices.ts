import { Router, Response } from 'express';
import { z } from 'zod';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = Router();
router.use(authenticate);

const createSchema = z.object({
  appointmentId: z.string(),
  discount: z.number().min(0).default(0),
  tax: z.number().min(0).default(0),
  paymentMethod: z.enum(['CASH', 'UPI', 'CARD', 'OTHER']).default('CASH'),
  notes: z.string().optional(),
});

function generateInvoiceNumber(): string {
  const now = new Date();
  return `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(Math.random() * 9000 + 1000)}`;
}

// GET /api/invoices
router.get('/', async (req: AuthRequest, res: Response) => {
  const invoices = await prisma.invoice.findMany({
    where: { salonId: req.user!.salonId },
    include: {
      appointment: {
        include: { customer: true, staff: true, service: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json({ data: invoices });
});

// GET /api/invoices/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const invoice = await prisma.invoice.findFirst({
    where: { id: req.params['id'], salonId: req.user!.salonId },
    include: {
      appointment: {
        include: { customer: true, staff: true, service: true },
      },
    },
  });
  if (!invoice) { res.status(404).json({ error: 'Invoice not found' }); return; }
  res.json({ data: invoice });
});

// POST /api/invoices — generate invoice from appointment
router.post('/', async (req: AuthRequest, res: Response) => {
  const body = createSchema.parse(req.body);

  const appt = await prisma.appointment.findFirst({
    where: { id: body.appointmentId, salonId: req.user!.salonId },
    include: { service: true, invoice: true },
  });
  if (!appt) { res.status(404).json({ error: 'Appointment not found' }); return; }
  if (appt.invoice) { res.status(400).json({ error: 'Invoice already exists for this appointment' }); return; }

  const total = Number(appt.service.price);
  const grandTotal = Math.max(0, total - body.discount) * (1 + body.tax / 100);

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber: generateInvoiceNumber(),
      total,
      discount: body.discount,
      tax: body.tax,
      grandTotal: Math.round(grandTotal * 100) / 100,
      paymentMethod: body.paymentMethod,
      status: 'PAID',
      paidAt: new Date(),
      notes: body.notes,
      appointmentId: body.appointmentId,
      salonId: req.user!.salonId,
    },
    include: {
      appointment: {
        include: { customer: true, staff: true, service: true },
      },
    },
  });

  // Mark appointment completed
  await prisma.appointment.update({
    where: { id: body.appointmentId },
    data: { status: 'COMPLETED' },
  });

  res.status(201).json({ data: invoice });
});

export default router;
