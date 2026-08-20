import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌸 Seeding Blossom database...');

  // Create a demo salon
  const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const salon = await prisma.salon.upsert({
    where: { id: 'demo-salon-1' },
    update: {},
    create: {
      id: 'demo-salon-1',
      name: 'Blossom Demo Studio',
      address: '42 MG Road, Bangalore',
      phone: '+91 98765 43210',
      email: 'hello@blossomdemo.com',
      trialEndsAt,
    },
  });

  // Create owner
  const passwordHash = await bcrypt.hash('demo1234', 12);
  await prisma.user.upsert({
    where: { email: 'demo@blossom.app' },
    update: {},
    create: {
      email: 'demo@blossom.app',
      passwordHash,
      name: 'Priya Sharma',
      role: 'OWNER',
      salonId: salon.id,
    },
  });

  // Staff
  const staff = await Promise.all([
    prisma.staff.upsert({ where: { id: 'staff-1' }, update: {}, create: {
      id: 'staff-1', name: 'Anaya Patel', role: 'STYLIST', color: '#c9a84c',
      phone: '+91 98111 22333', salonId: salon.id,
      workingHours: { mon: { start: '09:00', end: '18:00' }, tue: { start: '09:00', end: '18:00' }, wed: { start: '09:00', end: '18:00' }, thu: { start: '09:00', end: '18:00' }, fri: { start: '09:00', end: '18:00' }, sat: { start: '10:00', end: '17:00' } },
    } }),
    prisma.staff.upsert({ where: { id: 'staff-2' }, update: {}, create: {
      id: 'staff-2', name: 'Ritu Mehta', role: 'STYLIST', color: '#f7a8b0',
      phone: '+91 99222 33444', salonId: salon.id,
      workingHours: { mon: { start: '10:00', end: '19:00' }, tue: { start: '10:00', end: '19:00' }, thu: { start: '10:00', end: '19:00' }, fri: { start: '10:00', end: '19:00' }, sat: { start: '09:00', end: '18:00' } },
    } }),
  ]);

  // Services
  const services = await Promise.all([
    prisma.service.upsert({ where: { id: 'svc-1' }, update: {}, create: { id: 'svc-1', name: 'Haircut & Style', durationMins: 45, price: 350, category: 'Hair', salonId: salon.id } }),
    prisma.service.upsert({ where: { id: 'svc-2' }, update: {}, create: { id: 'svc-2', name: 'Hair Colour', durationMins: 120, price: 1500, category: 'Hair', salonId: salon.id } }),
    prisma.service.upsert({ where: { id: 'svc-3' }, update: {}, create: { id: 'svc-3', name: 'Facial', durationMins: 60, price: 900, category: 'Skin', salonId: salon.id } }),
    prisma.service.upsert({ where: { id: 'svc-4' }, update: {}, create: { id: 'svc-4', name: 'Waxing (Full Body)', durationMins: 90, price: 800, category: 'Body', salonId: salon.id } }),
    prisma.service.upsert({ where: { id: 'svc-5' }, update: {}, create: { id: 'svc-5', name: 'Mani-Pedi', durationMins: 75, price: 650, category: 'Nails', salonId: salon.id } }),
  ]);

  // Customers with varying visit patterns
  const customersData = [
    { id: 'cust-1', name: 'Kavitha Reddy', phone: '+91 98000 11111', email: 'kavitha@email.com' },
    { id: 'cust-2', name: 'Sneha Iyer', phone: '+91 97000 22222', email: 'sneha@email.com' },
    { id: 'cust-3', name: 'Divya Krishnan', phone: '+91 96000 33333' },
    { id: 'cust-4', name: 'Meera Nair', phone: '+91 95000 44444', email: 'meera@email.com' },
    { id: 'cust-5', name: 'Lakshmi Suresh', phone: '+91 94000 55555' },
    { id: 'cust-6', name: 'Pooja Joshi', phone: '+91 93000 66666', email: 'pooja@email.com' },
  ];

  const customers = await Promise.all(
    customersData.map((c) =>
      prisma.customer.upsert({
        where: { id: c.id },
        update: {},
        create: { ...c, salonId: salon.id },
      })
    )
  );

  // Create visit patterns for at-risk customers (simulate past visits)
  const atRiskPatterns = [
    { customerId: 'cust-1', avgReturnDays: 28, lastVisitAt: new Date(Date.now() - 52 * 24 * 60 * 60 * 1000), totalVisits: 8, totalRevenue: 9400, riskScore: 0.85, daysOverdue: 24 },
    { customerId: 'cust-2', avgReturnDays: 21, lastVisitAt: new Date(Date.now() - 38 * 24 * 60 * 60 * 1000), totalVisits: 12, totalRevenue: 15200, riskScore: 0.72, daysOverdue: 17 },
    { customerId: 'cust-3', avgReturnDays: 35, lastVisitAt: new Date(Date.now() - 58 * 24 * 60 * 60 * 1000), totalVisits: 5, totalRevenue: 6300, riskScore: 0.65, daysOverdue: 23 },
    { customerId: 'cust-4', avgReturnDays: 14, lastVisitAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000), totalVisits: 20, totalRevenue: 24000, riskScore: 0.78, daysOverdue: 11 },
  ];

  for (const vp of atRiskPatterns) {
    await prisma.visitPattern.upsert({
      where: { customerId: vp.customerId },
      update: vp,
      create: vp,
    });
  }

  // Create some recent appointments
  const now = new Date();
  const todayAppts = [
    { startsAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0), customerId: 'cust-5', staffId: 'staff-1', serviceId: 'svc-1' },
    { startsAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0), customerId: 'cust-6', staffId: 'staff-2', serviceId: 'svc-3' },
    { startsAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 30), customerId: 'cust-5', staffId: 'staff-1', serviceId: 'svc-5' },
  ];

  for (const appt of todayAppts) {
    const svc = services.find((s) => s.id === appt.serviceId)!;
    await prisma.appointment.create({
      data: {
        ...appt,
        endsAt: new Date(appt.startsAt.getTime() + svc.durationMins * 60 * 1000),
        salonId: salon.id,
        status: 'SCHEDULED',
      },
    }).catch(() => {}); // ignore if already exists
  }

  console.log('✅ Seed complete!');
  console.log('📧 Demo login: demo@blossom.app / demo1234');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
