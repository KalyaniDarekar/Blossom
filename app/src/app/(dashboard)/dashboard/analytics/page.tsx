'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { analyticsApi } from '@/lib/api';
import type { RevenueDataPoint } from 'shared/types';
import { TrendingUp, Calendar, Target, AlertCircle } from 'lucide-react';

const RANGE_OPTIONS = [7, 14, 30, 60, 90] as const;

export default function AnalyticsPage() {
  const [range, setRange] = useState<typeof RANGE_OPTIONS[number]>(30);
  const [revenue, setRevenue] = useState<RevenueDataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    analyticsApi.revenue(range)
      .then((r) => setRevenue(r.data.data))
      .finally(() => setLoading(false));
  }, [range]);

  const totalRevenue = revenue.reduce((s, d) => s + d.revenue, 0);
  const totalAppts = revenue.reduce((s, d) => s + d.appointments, 0);
  const avgRevPerAppt = totalAppts > 0 ? Math.round(totalRevenue / totalAppts) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-charcoal-700">Analytics</h1>
          <p className="text-charcoal-400 text-sm mt-0.5">Revenue and appointment trends</p>
        </div>
        <div className="flex gap-1 bg-blush-100 rounded-xl p-1">
          {RANGE_OPTIONS.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                range === r ? 'bg-white shadow-sm text-charcoal-700' : 'text-charcoal-400 hover:text-charcoal-600'
              }`}
            >
              {r}d
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: `Revenue (${range}d)`, value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: TrendingUp, color: 'bg-gold-100 text-gold-600' },
          { label: 'Total Appointments', value: totalAppts, icon: Calendar, color: 'bg-blue-100 text-blue-600' },
          { label: 'Avg. Per Appointment', value: `₹${avgRevPerAppt.toLocaleString('en-IN')}`, icon: Target, color: 'bg-green-100 text-green-600' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="card flex items-center gap-4"
            >
              <div className={`w-11 h-11 rounded-2xl ${s.color} flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-heading font-bold text-charcoal-700">{s.value}</div>
                <div className="text-xs text-charcoal-400">{s.label}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Revenue chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <h3 className="font-heading font-semibold text-charcoal-700 mb-5">Daily Revenue</h3>
        {loading ? (
          <div className="h-64 skeleton rounded-2xl" />
        ) : revenue.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-charcoal-300">
            <div className="text-center">
              <AlertCircle className="w-8 h-8 mx-auto mb-2" />
              <p className="text-sm">No revenue data for this period</p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenue}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c9a84c" stopOpacity={0.35} />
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
              <Area type="monotone" dataKey="revenue" stroke="#c9a84c" strokeWidth={2.5} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </motion.div>

      {/* Appointments chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card"
      >
        <h3 className="font-heading font-semibold text-charcoal-700 mb-5">Daily Appointments</h3>
        {loading ? (
          <div className="h-52 skeleton rounded-2xl" />
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenue} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0d0d0" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#686878' }}
                tickFormatter={(v) => new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
              <YAxis tick={{ fontSize: 11, fill: '#686878' }} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #f0d0d0', fontSize: 13 }} />
              <Bar dataKey="appointments" fill="#f7e8e8" stroke="#e4a0a0" strokeWidth={1} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </motion.div>
    </div>
  );
}
