// Shared TypeScript types across /app, /web, and /server

export type UserRole = 'OWNER' | 'RECEPTIONIST' | 'STYLIST';
export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'PAST_DUE' | 'CANCELLED';
export type SubscriptionPlan = 'STARTER' | 'GROWTH' | 'CHAIN';
export type AppointmentStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
export type PaymentMethod = 'CASH' | 'UPI' | 'CARD' | 'OTHER';
export type InvoiceStatus = 'PENDING' | 'PAID' | 'REFUNDED';

// ─── Auth ────────────────────────────────
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  salonId: string;
  avatarUrl?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  salonName: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

// ─── Salon ───────────────────────────────
export interface Salon {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
  plan: SubscriptionPlan;
  subscriptionStatus: SubscriptionStatus;
  trialEndsAt: string; // ISO date string
  createdAt: string;
}

// ─── Staff ───────────────────────────────
export interface WorkingHours {
  mon?: { start: string; end: string };
  tue?: { start: string; end: string };
  wed?: { start: string; end: string };
  thu?: { start: string; end: string };
  fri?: { start: string; end: string };
  sat?: { start: string; end: string };
  sun?: { start: string; end: string };
}

export interface Staff {
  id: string;
  name: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
  color: string;
  workingHours: WorkingHours;
  isActive: boolean;
  salonId: string;
  createdAt: string;
}

// ─── Service ─────────────────────────────
export interface Service {
  id: string;
  name: string;
  description?: string;
  durationMins: number;
  price: number;
  category?: string;
  isActive: boolean;
  salonId: string;
}

// ─── Customer ────────────────────────────
export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  notes?: string;
  avatarUrl?: string;
  salonId: string;
  visitPattern?: VisitPattern;
  createdAt: string;
}

export interface VisitPattern {
  id: string;
  customerId: string;
  avgReturnDays?: number;
  lastVisitAt?: string;
  nextExpectedAt?: string;
  totalVisits: number;
  totalRevenue: number;
  riskScore: number; // 0–1
  daysOverdue?: number;
}

// ─── Appointment ─────────────────────────
export interface Appointment {
  id: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  notes?: string;
  isWalkIn: boolean;
  customerId: string;
  customer?: Customer;
  staffId: string;
  staff?: Staff;
  serviceId: string;
  service?: Service;
  salonId: string;
  invoice?: Invoice;
  createdAt: string;
}

export interface CreateAppointmentRequest {
  startsAt: string;
  customerId: string;
  staffId: string;
  serviceId: string;
  isWalkIn?: boolean;
  notes?: string;
}

// ─── Invoice ─────────────────────────────
export interface Invoice {
  id: string;
  invoiceNumber: string;
  total: number;
  discount: number;
  tax: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  status: InvoiceStatus;
  paidAt?: string;
  notes?: string;
  appointmentId: string;
  appointment?: Appointment;
  salonId: string;
  createdAt: string;
}

export interface CreateInvoiceRequest {
  appointmentId: string;
  discount?: number;
  tax?: number;
  paymentMethod: PaymentMethod;
  notes?: string;
}

// ─── Retention / AI ──────────────────────
export interface AtRiskCustomer {
  customer: Customer;
  visitPattern: VisitPattern;
  revenueAtRisk: number;
  suggestedMessage?: string;
}

export interface GenerateMessageRequest {
  customerId: string;
  channel: 'whatsapp' | 'sms' | 'email';
}

export interface GenerateMessageResponse {
  message: string;
  channel: string;
  customerId: string;
}

// ─── Analytics ───────────────────────────
export interface DashboardStats {
  todayRevenue: number;
  weekRevenue: number;
  todayAppointments: number;
  weekAppointments: number;
  noShowRate: number;
  atRiskCount: number;
  revenueAtRisk: number;
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
  appointments: number;
}

// ─── API Response wrapper ─────────────────
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: string;
  details?: unknown;
}

// ─── Pricing ─────────────────────────────
export interface PricingTier {
  name: SubscriptionPlan;
  label: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  maxStaff: number;
  maxBranches: number;
  highlighted?: boolean;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    name: 'STARTER',
    label: 'Starter',
    monthlyPrice: 1,
    yearlyPrice: 2,
    maxStaff: 3,
    maxBranches: 1,
    features: [
      'Up to 3 staff members',
      'Appointment calendar',
      'Customer profiles',
      'Basic billing',
      'Email support',
    ],
  },
  {
    name: 'GROWTH',
    label: 'Growth',
    monthlyPrice: 1,
    yearlyPrice: 2,
    maxStaff: 10,
    maxBranches: 3,
    highlighted: true,
    features: [
      'Up to 10 staff members',
      '3 branches',
      'AI retention engine',
      'WhatsApp messaging',
      'Advanced analytics',
      'Priority support',
    ],
  },
  {
    name: 'CHAIN',
    label: 'Chain',
    monthlyPrice: 1,
    yearlyPrice: 2,
    maxStaff: 999,
    maxBranches: 999,
    features: [
      'Unlimited staff',
      'Unlimited branches',
      'AI retention engine',
      'WhatsApp + SMS',
      'Custom analytics',
      'Dedicated account manager',
      'API access',
    ],
  },
];
