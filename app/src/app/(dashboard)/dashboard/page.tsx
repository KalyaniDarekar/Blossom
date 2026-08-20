'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, Calendar, Users, AlertTriangle,
  IndianRupee, Activity, ArrowUpRight
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { analyticsApi } from '@/lib/api';
import type { DashboardStats, RevenueDataPoint } from 'shared/types';

// Animated counter hook
function useCountUp(target: number, duration = 1000) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return value;
}

function StatCard({
  label, value, prefix = '', icon: Icon, color, subtext, delay = 0
}: {
  label: string; value: number; prefix?: string;
  icon: React.ComponentType<{ className?: string }>; color: string; subtext?: string; delay?: number;
}) {
  const displayed = useCountUp(value);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="card-hover"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-2xl ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
        <ArrowUpRight className="w-4 h-4 text-charcoal-300" />
      </div>
      <div className="text-3xl font-heading font-bold text-charcoal-700 mb-1">
        {prefix}{displayed.toLocaleString('en-IN')}
      </div>
      <div className="text-sm font-medium text-charcoal-400">{label}</div>
      {subtext && <div className="text-xs text-charcoal-300 mt-0.5">{subtext}</div>}
    </motion.div>
  );
}

import { useAuthStore } from '@/store/auth.store';
import toast from 'react-hot-toast';
import { Copy } from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [revenue, setRevenue] = useState<RevenueDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const { salon } = useAuthStore();

  useEffect(() => {
    Promise.all([analyticsApi.dashboard(), analyticsApi.revenue(14)]).then(([s, r]) => {
      setStats(s.data.data);
      setRevenue(r.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const copyBookingLink = () => {
    if (!salon) return;
    const url = `${window.location.origin}/book/${salon.id}`;
    navigator.clipboard.writeText(url);
    toast.success('Booking link copied to clipboard!');
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-charcoal-700">Overview</h1>
          <p className="text-charcoal-400 text-sm mt-0.5">Here&apos;s how your salon is performing</p>
        </div>
        <button 
          onClick={copyBookingLink}
          className="flex items-center gap-2 px-4 py-2 bg-charcoal-700 text-white rounded-xl text-sm font-medium hover:bg-charcoal-600 transition-colors"
        >
          <Copy className="w-4 h-4" />
          Copy Booking Link
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Today's Revenue" value={stats?.todayRevenue ?? 0} prefix="₹"
          icon={IndianRupee} color="bg-gold-100 text-gold-600" delay={0}
        />
        <StatCard
          label="Today's Appointments" value={stats?.todayAppointments ?? 0}
          icon={Calendar} color="bg-blue-100 text-blue-600" delay={0.08}
        />
        <StatCard
          label="At-Risk Customers" value={stats?.atRiskCount ?? 0}
          icon={AlertTriangle} color="bg-red-100 text-red-500"
          subtext="Need follow-up" delay={0.16}
        />
        <StatCard
          label="Revenue at Risk" value={stats?.revenueAtRisk ?? 0} prefix="₹"
          icon={TrendingUp} color="bg-blush-200 text-blush-600" delay={0.24}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-3 gap-4">
        {/* Revenue area chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading font-semibold text-charcoal-700">Revenue (14 days)</h3>
              <p className="text-xs text-charcoal-400">Daily revenue trend</p>
            </div>
            <div className="badge-gold">₹{(stats?.weekRevenue ?? 0).toLocaleString('en-IN')} this week</div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenue}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c9a84c" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#c9a84c" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0d0d0" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#686878' }}
                tickFormatter={(v) => new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
              <YAxis tick={{ fontSize: 11, fill: '#686878' }} tickFormatter={(v) => `₹${v}`} />
              <Tooltip
                formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
                contentStyle={{ borderRadius: 12, border: '1px solid #f0d0d0', fontSize: 13 }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#c9a84c" strokeWidth={2}
                fill="url(#revenueGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Appointments bar chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38 }}
          className="card"
        >
          <div className="mb-4">
            <h3 className="font-heading font-semibold text-charcoal-700">Appointments</h3>
            <p className="text-xs text-charcoal-400">14-day view</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenue} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0d0d0" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#686878' }}
                tickFormatter={(v) => new Date(v).toLocaleDateString('en-IN', { day: 'numeric' })} />
              <YAxis tick={{ fontSize: 10, fill: '#686878' }} allowDecimals={false} />
              <Tooltip
                formatter={(v: number) => [v, 'Appointments']}
                contentStyle={{ borderRadius: 12, border: '1px solid #f0d0d0', fontSize: 13 }}
              />
              <Bar dataKey="appointments" fill="#f7e8e8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Quick stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="grid grid-cols-3 gap-4"
      >
        {[
          { label: 'Weekly Appointments', value: stats?.weekAppointments ?? 0, icon: Calendar },
          { label: 'No-Show Rate', value: stats?.noShowRate ?? 0, suffix: '%', icon: Activity },
          { label: 'Week Revenue', value: stats?.weekRevenue ?? 0, prefix: '₹', icon: TrendingUp },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="card flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-charcoal-50 flex items-center justify-center">
                <Icon className="w-5 h-5 text-charcoal-400" />
              </div>
              <div>
                <div className="text-xl font-heading font-bold text-charcoal-700">
                  {item.prefix}{item.value.toLocaleString('en-IN')}{item.suffix}
                </div>
                <div className="text-xs text-charcoal-400">{item.label}</div>
              </div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-40 skeleton" />
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card h-32 skeleton" />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="card col-span-2 h-64 skeleton" />
        <div className="card h-64 skeleton" />
      </div>
    </div>
  );
}
