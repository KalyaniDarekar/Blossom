'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Calendar, Users, Heart, BarChart3,
  CheckCircle, ArrowRight, Star, ChevronLeft, ChevronRight,
  AlertTriangle, MessageCircle, TrendingUp, Scissors, Clock,
  Shield, Zap, Globe
} from 'lucide-react';
import { PRICING_TIERS } from 'shared/types';

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass shadow-lg' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#1a1a2e] flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-[#c9a84c]" />
          </div>
          <span className="font-heading font-bold text-lg text-[#1a1a2e]">Blossom</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#686878]">
          <a href="#features" className="hover:text-[#1a1a2e] transition-colors">Features</a>
          <a href="#ai-engine" className="hover:text-[#1a1a2e] transition-colors">AI Engine</a>
          <a href="#pricing" className="hover:text-[#1a1a2e] transition-colors">Pricing</a>
          <a href="#testimonials" className="hover:text-[#1a1a2e] transition-colors">Reviews</a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="http://localhost:3001/login"
            className="text-sm font-medium text-[#1a1a2e] hover:opacity-70 transition-opacity">
            Sign in
          </Link>
          <Link href="http://localhost:3001/signup"
            className="bg-[#1a1a2e] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#2d2d3d] active:scale-95 transition-all">
            Start Free Trial →
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#fdf6f0] via-[#fde8e8] to-[#fdf6f0]" />
      <div className="absolute top-20 left-10 w-72 h-72 bg-[#c9a84c]/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#f7e8e8]/60 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-6 py-20 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 bg-white/80 border border-[#f0d0d0] rounded-full px-4 py-2 text-sm font-medium text-[#b08a30] mb-8 backdrop-blur-sm"
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI-powered customer retention · Now in India
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-5xl md:text-7xl font-heading font-bold text-[#1a1a2e] leading-tight mb-6"
        >
          Your salon, <br />
          <span className="text-gradient">brilliantly</span> managed.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="text-xl text-[#686878] max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Blossom combines appointment booking, staff management, billing,
          and an <strong className="text-[#1a1a2e]">AI engine that predicts which customers are about to stop coming back</strong> — and sends them a personalized message before they do.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mb-6"
        >
          <Link href="http://localhost:3001/signup"
            className="group inline-flex items-center gap-2 bg-[#c9a84c] text-[#1a1a2e] font-bold text-base px-8 py-4 rounded-2xl hover:bg-[#e8bb55] active:scale-95 transition-all shadow-lg shadow-[#c9a84c]/25">
            Start 7-Day Free Trial
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <a href="#features"
            className="inline-flex items-center gap-2 bg-white border border-[#f0d0d0] text-[#1a1a2e] font-semibold text-base px-8 py-4 rounded-2xl hover:border-[#c9a84c] transition-all">
            See how it works
          </a>
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65 }}
          className="text-sm text-[#9898a8]"
        >
          No credit card required · Cancel anytime · Setup in 5 minutes
        </motion.p>

        {/* Dashboard mockup */}
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.7, duration: 0.8, ease: 'easeOut' }}
          className="mt-16 relative max-w-4xl mx-auto"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#fdf6f0] via-transparent to-transparent z-10 pointer-events-none" />
          <div className="bg-[#1a1a2e] rounded-3xl p-4 shadow-2xl shadow-[#1a1a2e]/20">
            {/* Mock browser bar */}
            <div className="flex items-center gap-2 mb-4 px-2">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
              <div className="flex-1 bg-[#2d2d3d] rounded-lg h-6 ml-3" />
            </div>
            {/* Mock dashboard */}
            <div className="bg-[#fdf6f0] rounded-2xl p-4 grid grid-cols-4 gap-3 text-left">
              <div className="col-span-1 bg-[#1a1a2e] rounded-xl p-3 space-y-3">
                {['Overview', 'Appointments', 'Customers', 'Retention AI', 'Billing'].map((item) => (
                  <div key={item} className={`text-xs px-2 py-1.5 rounded-lg ${item === 'Retention AI' ? 'bg-[#c9a84c] text-[#1a1a2e] font-semibold' : 'text-[#9898a8]'}`}>{item}</div>
                ))}
              </div>
              <div className="col-span-3 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Today's Revenue", val: '₹12,400' },
                    { label: 'At-Risk Customers', val: '7' },
                    { label: 'Revenue at Risk', val: '₹38,200' },
                  ].map((s) => (
                    <div key={s.label} className="bg-white rounded-xl p-3">
                      <div className="font-heading font-bold text-lg text-[#1a1a2e]">{s.val}</div>
                      <div className="text-[10px] text-[#9898a8]">{s.label}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-white rounded-xl p-3">
                  <div className="text-xs font-semibold text-[#1a1a2e] mb-2">At-Risk Customers</div>
                  {[
                    { name: 'Priya Sharma', service: 'Hair Colour', days: '23 days overdue', risk: 85 },
                    { name: 'Ananya Patel', service: 'Facial', days: '18 days overdue', risk: 68 },
                  ].map((c) => (
                    <div key={c.name} className="flex items-center gap-2 py-1.5 border-b border-[#f0d0d0] last:border-0">
                      <div className="w-6 h-6 rounded-full bg-[#f7e8e8] flex items-center justify-center text-[#c9a84c] text-[10px] font-bold">{c.name.charAt(0)}</div>
                      <div className="flex-1">
                        <div className="text-[10px] font-semibold text-[#1a1a2e]">{c.name} <span className="text-[#9898a8] font-normal">· {c.service}</span></div>
                        <div className="text-[9px] text-[#c9a84c]">{c.days}</div>
                      </div>
                      <div className="text-[10px] font-bold text-red-500">{c.risk}%</div>
                      <div className="bg-[#c9a84c] text-[#1a1a2e] text-[9px] font-semibold px-2 py-0.5 rounded-md">Send Msg</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Problem / Solution ────────────────────────────────────────────────────────
function FadeInSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function ProblemSolution() {
  const problems = [
    { icon: AlertTriangle, label: 'Customers lapse silently', desc: 'You only notice they\'re gone months later' },
    { icon: Calendar, label: 'No-shows waste stylist time', desc: 'Last-minute cancellations with no visibility' },
    { icon: Clock, label: 'Manual follow-ups don\'t scale', desc: 'Remembering to message each customer is exhausting' },
  ];
  const solutions = [
    { icon: Heart, label: 'AI detects at-risk customers', desc: 'Based on each customer\'s personal return pattern' },
    { icon: MessageCircle, label: 'Auto-draft win-back messages', desc: 'Personalized by name, service, and stylist' },
    { icon: BarChart3, label: 'See revenue at risk clearly', desc: 'Know exactly how much is slipping away each week' },
  ];

  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <FadeInSection>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-heading font-bold text-[#1a1a2e] mb-4">
              Running a salon is hard.<br />We make it easier.
            </h2>
            <p className="text-[#686878] max-w-xl mx-auto">
              Most salons lose 30–40% of customers silently every year. Here&apos;s what Blossom changes.
            </p>
          </div>
        </FadeInSection>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Problems */}
          <div className="space-y-6">
            <FadeInSection delay={0.1}>
              <div className="text-sm font-semibold text-red-500 uppercase tracking-widest mb-4">The Problem</div>
            </FadeInSection>
            {problems.map((p, i) => {
              const Icon = p.icon;
              return (
                <FadeInSection key={p.label} delay={0.15 + i * 0.1}>
                  <div className="flex items-start gap-4 p-5 bg-red-50 border border-red-100 rounded-2xl">
                    <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-red-500" />
                    </div>
                    <div>
                      <div className="font-semibold text-[#1a1a2e] mb-1">{p.label}</div>
                      <div className="text-sm text-[#686878]">{p.desc}</div>
                    </div>
                  </div>
                </FadeInSection>
              );
            })}
          </div>

          {/* Solutions */}
          <div className="space-y-6">
            <FadeInSection delay={0.1}>
              <div className="text-sm font-semibold text-[#b08a30] uppercase tracking-widest mb-4">The Blossom Way</div>
            </FadeInSection>
            {solutions.map((s, i) => {
              const Icon = s.icon;
              return (
                <FadeInSection key={s.label} delay={0.2 + i * 0.1}>
                  <div className="flex items-start gap-4 p-5 bg-[#fdf8ee] border border-[#f3d990] rounded-2xl">
                    <div className="w-10 h-10 rounded-xl bg-[#c9a84c]/20 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#c9a84c]" />
                    </div>
                    <div>
                      <div className="font-semibold text-[#1a1a2e] mb-1">{s.label}</div>
                      <div className="text-sm text-[#686878]">{s.desc}</div>
                    </div>
                  </div>
                </FadeInSection>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────
function Features() {
  const features = [
    {
      icon: Calendar, title: 'Smart Appointment Calendar',
      desc: 'Week view with drag-and-drop rescheduling. Walk-ins and advance bookings. Stylist availability at a glance.',
      color: 'bg-blue-50 text-blue-500',
    },
    {
      icon: Heart, title: 'AI Retention Engine',
      desc: 'Learns each customer\'s personal return cycle. Alerts you the moment they\'re at risk. Claude drafts a personalized message.',
      color: 'bg-red-50 text-red-500',
    },
    {
      icon: Users, title: 'Customer Intelligence',
      desc: 'Full visit history, service preferences, notes, and auto-calculated return patterns per customer.',
      color: 'bg-purple-50 text-purple-500',
    },
    {
      icon: Scissors, title: 'Staff Management',
      desc: 'Add staff, set working hours, assign roles. See who\'s busy at a glance.',
      color: 'bg-amber-50 text-amber-500',
    },
    {
      icon: TrendingUp, title: 'Billing & Invoices',
      desc: 'Generate bills from completed appointments. Cash, UPI, card. Printable invoices in seconds.',
      color: 'bg-green-50 text-green-600',
    },
    {
      icon: BarChart3, title: 'Business Analytics',
      desc: 'Daily/weekly revenue, appointment rates, no-show tracking. Know your numbers without spreadsheets.',
      color: 'bg-[#fdf8ee] text-[#c9a84c]',
    },
  ];

  return (
    <section id="features" className="py-24 bg-[#fdf6f0]">
      <div className="max-w-7xl mx-auto px-6">
        <FadeInSection>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#b08a30] bg-[#fdf8ee] border border-[#f3d990] px-4 py-2 rounded-full mb-4">
              <Zap className="w-3.5 h-3.5" /> Everything you need
            </div>
            <h2 className="text-4xl font-heading font-bold text-[#1a1a2e] mb-4">
              One platform, your entire salon
            </h2>
            <p className="text-[#686878] max-w-xl mx-auto">
              From the first appointment to the win-back message — Blossom handles it all.
            </p>
          </div>
        </FadeInSection>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <FadeInSection key={f.title} delay={i * 0.08}>
                <motion.div
                  whileHover={{ y: -6, boxShadow: '0 20px 60px rgba(26,26,46,0.10)' }}
                  transition={{ duration: 0.2 }}
                  className="bg-white rounded-3xl p-6 border border-[#f0d0d0] cursor-default"
                >
                  <div className={`w-12 h-12 rounded-2xl ${f.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading font-bold text-[#1a1a2e] text-lg mb-2">{f.title}</h3>
                  <p className="text-[#686878] text-sm leading-relaxed">{f.desc}</p>
                </motion.div>
              </FadeInSection>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── AI Engine ────────────────────────────────────────────────────────────────
function AIEngine() {
  const steps = [
    {
      num: '01', icon: Calendar, title: 'Visit Tracked',
      desc: 'Every completed appointment is logged. Blossom starts building your customer\'s personal visit fingerprint.',
    },
    {
      num: '02', icon: TrendingUp, title: 'Pattern Learned',
      desc: 'After 2+ visits, we calculate their exact average return cycle — e.g., Priya usually returns every 5.3 weeks.',
    },
    {
      num: '03', icon: MessageCircle, title: 'Alert + Message Sent',
      desc: 'When she\'s overdue, you\'re alerted. One click generates a personalized win-back message via Claude AI.',
    },
  ];

  return (
    <section id="ai-engine" className="py-24 bg-[#1a1a2e]">
      <div className="max-w-7xl mx-auto px-6">
        <FadeInSection>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#c9a84c] bg-[#c9a84c]/10 border border-[#c9a84c]/20 px-4 py-2 rounded-full mb-4">
              <Sparkles className="w-3.5 h-3.5" /> Powered by Claude AI
            </div>
            <h2 className="text-4xl font-heading font-bold text-white mb-4">
              The AI retention engine
            </h2>
            <p className="text-[#9898a8] max-w-2xl mx-auto text-lg">
              Not a generic &quot;it&apos;s been 30 days&quot; rule. Blossom learns each customer&apos;s individual pattern and acts on <em>their</em> timeline.
            </p>
          </div>
        </FadeInSection>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connector lines */}
          <div className="hidden md:block absolute top-12 left-[calc(16.67%+24px)] right-[calc(16.67%+24px)] h-px bg-[#c9a84c]/20" />

          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <FadeInSection key={s.num} delay={i * 0.15}>
                <div className="relative text-center">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="w-16 h-16 rounded-2xl bg-[#c9a84c]/10 border border-[#c9a84c]/20 flex items-center justify-center mx-auto mb-6"
                  >
                    <Icon className="w-8 h-8 text-[#c9a84c]" />
                  </motion.div>
                  <div className="text-4xl font-heading font-bold text-[#c9a84c]/20 mb-2">{s.num}</div>
                  <h3 className="font-heading font-bold text-white text-xl mb-3">{s.title}</h3>
                  <p className="text-[#9898a8] text-sm leading-relaxed">{s.desc}</p>
                </div>
              </FadeInSection>
            );
          })}
        </div>

        {/* Example message */}
        <FadeInSection delay={0.4}>
          <div className="mt-16 bg-[#2d2d3d] rounded-3xl p-8 border border-[#c9a84c]/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <span className="text-[#9898a8] text-sm">Sample AI-drafted WhatsApp message</span>
            </div>
            <p className="text-white leading-relaxed">
              Hi <strong className="text-[#c9a84c]">Priya</strong>! 🌸 It&apos;s been a while since your last hair colour session with <strong className="text-[#c9a84c]">Anaya</strong> at <strong className="text-[#c9a84c]">Blossom Studio</strong>. We miss you! Your colour is probably due for a refresh 😊 — book your next appointment this week and we&apos;ll take extra special care of you. Reply to this to book! 💛
            </p>
          </div>
        </FadeInSection>
      </div>
    </section>
  );
}

// ─── Pricing ──────────────────────────────────────────────────────────────────
function Pricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <FadeInSection>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-heading font-bold text-[#1a1a2e] mb-4">Simple, honest pricing</h2>
            <p className="text-[#686878] mb-6">Start free for 7 days. No credit card required.</p>
            <div className="inline-flex items-center gap-2 bg-[#fdf6f0] border border-[#f0d0d0] rounded-xl p-1">
              <button
                onClick={() => setYearly(false)}
                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${!yearly ? 'bg-white shadow-sm text-[#1a1a2e]' : 'text-[#9898a8]'}`}
              >
                Monthly
              </button>
              <button
                onClick={() => setYearly(true)}
                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${yearly ? 'bg-white shadow-sm text-[#1a1a2e]' : 'text-[#9898a8]'}`}
              >
                Yearly <span className="text-green-600">–20%</span>
              </button>
            </div>
          </div>
        </FadeInSection>

        <div className="grid md:grid-cols-3 gap-6">
          {PRICING_TIERS.map((tier, i) => (
            <FadeInSection key={tier.name} delay={i * 0.1}>
              <motion.div
                whileHover={{ y: -8, boxShadow: tier.highlighted ? '0 20px 60px rgba(201,168,76,0.25)' : '0 20px 60px rgba(26,26,46,0.10)' }}
                transition={{ duration: 0.2 }}
                className={`rounded-3xl p-7 border-2 relative ${
                  tier.highlighted
                    ? 'border-[#c9a84c] bg-[#1a1a2e] text-white'
                    : 'border-[#f0d0d0] bg-white'
                }`}
              >
                {tier.highlighted && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#c9a84c] text-[#1a1a2e] text-xs font-bold px-4 py-1.5 rounded-full">
                    Most Popular
                  </div>
                )}
                <div className={`font-heading font-bold text-xl mb-2 ${tier.highlighted ? 'text-white' : 'text-[#1a1a2e]'}`}>
                  {tier.label}
                </div>
                <div className="mb-6">
                  <span className={`text-4xl font-heading font-bold ${tier.highlighted ? 'text-[#c9a84c]' : 'text-[#1a1a2e]'}`}>
                    ₹{yearly ? tier.yearlyPrice : tier.monthlyPrice}
                  </span>
                  <span className={`text-sm ${tier.highlighted ? 'text-[#9898a8]' : 'text-[#686878]'}`}>/month</span>
                </div>
                <ul className="space-y-3 mb-7">
                  {tier.features.map((f) => (
                    <li key={f} className={`flex items-start gap-2 text-sm ${tier.highlighted ? 'text-[#c8c8d0]' : 'text-[#686878]'}`}>
                      <CheckCircle className={`w-4 h-4 shrink-0 mt-0.5 ${tier.highlighted ? 'text-[#c9a84c]' : 'text-green-500'}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="http://localhost:3001/signup"
                  className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all active:scale-95 ${
                    tier.highlighted
                      ? 'bg-[#c9a84c] text-[#1a1a2e] hover:bg-[#e8bb55]'
                      : 'bg-[#1a1a2e] text-white hover:bg-[#2d2d3d]'
                  }`}>
                  Start Free Trial →
                </Link>
              </motion.div>
            </FadeInSection>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    name: 'Priya Nair', salon: 'Glow Studio, Bangalore',
    text: 'We recovered 3 customers in the first week just from the AI messages. One of them became a regular again after a year of no visits. I was amazed.',
    rating: 5,
  },
  {
    name: 'Ritu Sharma', salon: 'Silk & Sheen, Mumbai',
    text: 'The retention dashboard is a game-changer. I can see exactly who\'s about to leave and do something about it before it\'s too late.',
    rating: 5,
  },
  {
    name: 'Kavitha Reddy', salon: 'Bloom Salon, Hyderabad',
    text: 'Finally a salon app that feels premium and actually works. The booking calendar is so clean. My staff love it.',
    rating: 5,
  },
  {
    name: 'Anjali Mehta', salon: 'The Mane Studio, Delhi',
    text: 'I used to track everything in WhatsApp groups and notebooks. Blossom changed everything. Setup took 20 minutes.',
    rating: 5,
  },
];

function Testimonials() {
  const [idx, setIdx] = useState(0);
  const t = TESTIMONIALS[idx]!;

  return (
    <section id="testimonials" className="py-24 bg-[#fdf6f0]">
      <div className="max-w-4xl mx-auto px-6">
        <FadeInSection>
          <div className="text-center mb-12">
            <h2 className="text-4xl font-heading font-bold text-[#1a1a2e] mb-4">Loved by salon owners</h2>
            <div className="flex justify-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-[#c9a84c] text-[#c9a84c]" />
              ))}
            </div>
          </div>
        </FadeInSection>

        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className="bg-white rounded-3xl p-10 border border-[#f0d0d0] text-center shadow-sm"
            >
              <div className="flex justify-center gap-1 mb-6">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#c9a84c] text-[#c9a84c]" />
                ))}
              </div>
              <p className="text-xl text-[#1a1a2e] leading-relaxed font-medium mb-6 max-w-2xl mx-auto">
                &ldquo;{t.text}&rdquo;
              </p>
              <div className="font-heading font-bold text-[#1a1a2e]">{t.name}</div>
              <div className="text-sm text-[#686878]">{t.salon}</div>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-center gap-3 mt-8">
            <button
              onClick={() => setIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
              className="w-10 h-10 rounded-full border border-[#f0d0d0] bg-white flex items-center justify-center hover:border-[#c9a84c] transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-[#686878]" />
            </button>
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === idx ? 'bg-[#c9a84c] scale-125' : 'bg-[#f0d0d0]'}`}
              />
            ))}
            <button
              onClick={() => setIdx((i) => (i + 1) % TESTIMONIALS.length)}
              className="w-10 h-10 rounded-full border border-[#f0d0d0] bg-white flex items-center justify-center hover:border-[#c9a84c] transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-[#686878]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── CTA + Footer ─────────────────────────────────────────────────────────────
function CTAFooter() {
  const [email, setEmail] = useState('');

  return (
    <>
      <section className="py-24 bg-[#1a1a2e] relative overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#c9a84c]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-3xl mx-auto px-6 text-center relative">
          <FadeInSection>
            <Sparkles className="w-10 h-10 text-[#c9a84c] mx-auto mb-6" />
            <h2 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">
              Ready to grow your salon?
            </h2>
            <p className="text-[#9898a8] text-lg mb-10">
              Join hundreds of salons using Blossom to retain customers and grow revenue. Start your 7-day free trial today.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto mb-4">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 px-4 py-3.5 rounded-xl bg-[#2d2d3d] text-white placeholder:text-[#686878] border border-[#686878]/30 focus:outline-none focus:border-[#c9a84c] text-sm"
              />
              <Link href={`http://localhost:3001/signup${email ? `?email=${encodeURIComponent(email)}` : ''}`}
                className="bg-[#c9a84c] text-[#1a1a2e] font-bold px-6 py-3.5 rounded-xl hover:bg-[#e8bb55] active:scale-95 transition-all text-sm whitespace-nowrap">
                Start Free Trial →
              </Link>
            </div>
            <p className="text-[#686878] text-xs">No credit card required · Cancel anytime</p>
          </FadeInSection>
        </div>
      </section>

      <footer className="bg-[#12121e] text-[#686878] py-12">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-xl bg-[#c9a84c] flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-[#1a1a2e]" />
              </div>
              <span className="font-heading font-bold text-white">Blossom</span>
            </div>
            <p className="text-sm leading-relaxed">
              AI-powered salon management for independent salons and small salon chains.
            </p>
          </div>
          {[
            { title: 'Product', links: ['Features', 'AI Engine', 'Pricing', 'Changelog'] },
            { title: 'Company', links: ['About', 'Blog', 'Careers', 'Press'] },
            { title: 'Support', links: ['Help Center', 'Contact', 'Privacy', 'Terms'] },
          ].map((col) => (
            <div key={col.title}>
              <div className="font-semibold text-white text-sm mb-4">{col.title}</div>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l}><a href="#" className="text-sm hover:text-white transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-10 pt-6 border-t border-[#2d2d3d] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs">© 2025 Blossom. Made with 🌸 in India.</p>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1"><Globe className="w-3 h-3" /> India</div>
            <div className="flex items-center gap-1"><Shield className="w-3 h-3" /> SOC2 Ready</div>
          </div>
        </div>
      </footer>
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <>
      <Navbar />
      <Hero />
      <ProblemSolution />
      <Features />
      <AIEngine />
      <Pricing />
      <Testimonials />
      <CTAFooter />
    </>
  );
}
