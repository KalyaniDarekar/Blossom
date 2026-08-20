# 🌸 Blossom — AI-Powered Salon Management SaaS

A full-stack salon management platform with an AI-driven customer retention engine.

## Project Structure

```
/salon-saas (root)
  /web          → Marketing website (Next.js 14, port 3000)
  /app          → Dashboard application (Next.js 14, port 3001)
  /server       → Backend API (Express + Prisma, port 4000)
  /prisma       → Database schema + seed
  /shared       → Shared TypeScript types
```

## Quick Start

### Prerequisites
- Node.js 18+
- pnpm (`npm install -g pnpm`)
- PostgreSQL running locally (or Neon/Supabase connection string)

### 1. Database Setup

```bash
# Create database
createdb blossom_db

# Copy env and configure
cp server/.env.example server/.env
# Edit DATABASE_URL in server/.env

# Push schema and seed
pnpm db:push
pnpm db:seed
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Run Development Servers

```bash
# Run all at once (server + app + web)
pnpm dev

# Or individually:
pnpm dev:server   # API at http://localhost:4000
pnpm dev:app      # Dashboard at http://localhost:3001
pnpm dev:web      # Marketing site at http://localhost:3000
```

### 4. Demo Login

After seeding, log into the dashboard with:
- **Email:** `demo@blossom.app`
- **Password:** `demo1234`

## Environment Variables

### `/server/.env`
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/blossom_db"
JWT_SECRET="your-secret-key"
PORT=4000
FRONTEND_URL="http://localhost:3001"
ANTHROPIC_API_KEY=""       # Optional: enables real AI message drafting
RAZORPAY_KEY_ID=""         # Optional: enables real payment processing
RAZORPAY_KEY_SECRET=""
TWILIO_ACCOUNT_SID=""      # Optional: enables real WhatsApp sending
TWILIO_AUTH_TOKEN=""
```

### `/app/.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## Features

### Dashboard App
- 🗓️ **Appointments** — Week calendar with status management
- 👥 **Customers** — Profiles with full visit history and at-risk indicators
- 💅 **Staff** — Management with color-coded calendar assignments
- 🧾 **Billing** — Invoice generation with discount, tax, payment method
- 💜 **Retention AI** — At-risk list + Claude-drafted personalized messages
- 📊 **Analytics** — Revenue and appointment charts

### Marketing Website
- Hero with animated dashboard mockup
- Problem/Solution section
- Features showcase
- AI Engine 3-step diagram
- Pricing (3 tiers, monthly/yearly)
- Testimonials carousel
- CTA with trial signup

### AI Features (Claude API)
When `ANTHROPIC_API_KEY` is set, the retention engine generates truly personalized win-back messages using each customer's name, last service, stylist, and days overdue. Without the key, a high-quality stub message is returned.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| State | Zustand |
| Charts | Recharts |
| Backend | Express + TypeScript |
| Database | PostgreSQL + Prisma |
| Auth | JWT (bcryptjs) |
| AI | Claude API (Anthropic) |
| Payments | Razorpay (stub) |
| Messaging | Twilio WhatsApp (stub) |
