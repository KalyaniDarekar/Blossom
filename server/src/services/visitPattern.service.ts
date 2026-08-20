import { prisma } from '../lib/prisma';

/**
 * Recalculates a customer's VisitPattern after a completed appointment.
 * Computes: avgReturnDays, nextExpectedAt, riskScore, daysOverdue
 */
export async function updateVisitPattern(customerId: string, salonId: string) {
  // Get all completed appointments for this customer, sorted by date
  const appointments = await prisma.appointment.findMany({
    where: { customerId, salonId, status: 'COMPLETED' },
    include: { invoice: true },
    orderBy: { startsAt: 'asc' },
  });

  if (appointments.length === 0) return;

  const lastAppt = appointments[appointments.length - 1]!;
  const lastVisitAt = lastAppt.startsAt;
  const totalVisits = appointments.length;

  // Total revenue from paid invoices
  const totalRevenue = appointments.reduce((sum, a) => {
    return sum + (a.invoice ? Number(a.invoice.grandTotal) : 0);
  }, 0);

  // Compute avg return days (need at least 2 visits)
  let avgReturnDays: number | null = null;
  let nextExpectedAt: Date | null = null;
  let riskScore = 0;
  let daysOverdue: number | null = null;

  if (appointments.length >= 2) {
    const gaps: number[] = [];
    for (let i = 1; i < appointments.length; i++) {
      const prev = appointments[i - 1]!.startsAt;
      const curr = appointments[i]!.startsAt;
      const diffMs = curr.getTime() - prev.getTime();
      gaps.push(diffMs / (1000 * 60 * 60 * 24));
    }
    avgReturnDays = Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length);
    nextExpectedAt = new Date(lastVisitAt.getTime() + avgReturnDays * 24 * 60 * 60 * 1000);

    const now = new Date();
    const daysSinceLastVisit = (now.getTime() - lastVisitAt.getTime()) / (1000 * 60 * 60 * 24);
    daysOverdue = Math.max(0, Math.round(daysSinceLastVisit - avgReturnDays));

    // Risk score: 0 (just visited) → 1 (very overdue)
    // At 2× their normal cycle = risk 1.0
    riskScore = Math.min(1, daysOverdue / avgReturnDays);
  }

  await prisma.visitPattern.upsert({
    where: { customerId },
    create: {
      customerId,
      avgReturnDays,
      lastVisitAt,
      nextExpectedAt,
      totalVisits,
      totalRevenue,
      riskScore,
      daysOverdue,
    },
    update: {
      avgReturnDays,
      lastVisitAt,
      nextExpectedAt,
      totalVisits,
      totalRevenue,
      riskScore,
      daysOverdue,
    },
  });
}

/**
 * Recalculates risk scores for ALL customers in a salon.
 * Call this nightly or on demand.
 */
export async function refreshAllVisitPatterns(salonId: string) {
  const customers = await prisma.customer.findMany({
    where: { salonId },
    select: { id: true },
  });
  await Promise.all(customers.map((c) => updateVisitPattern(c.id, salonId)));
}
