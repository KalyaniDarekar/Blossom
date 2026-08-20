'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Calendar, Users, UserCheck, Receipt,
  Heart, BarChart3, Settings, LogOut, Sparkles, Bell, Clock
} from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { salonApi } from '@/lib/api';
import TrialBanner from '@/components/TrialBanner';

const NAV_ITEMS = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { href: '/dashboard/appointments', icon: Calendar, label: 'Appointments' },
  { href: '/dashboard/customers', icon: Users, label: 'Customers' },
  { href: '/dashboard/staff', icon: UserCheck, label: 'Staff' },
  { href: '/dashboard/billing', icon: Receipt, label: 'Billing' },
  { href: '/dashboard/retention', icon: Heart, label: 'Retention AI', badge: '✨' },
  { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, user, salon, logout, setSalon } = useAuthStore();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated()) {
      router.replace('/login');
      return;
    }
    // Refresh salon info
    salonApi.get().then((r) => setSalon(r.data.data)).catch(() => {});
  }, [isAuthenticated, router, setSalon]);

  if (!mounted || !isAuthenticated()) return null;

  return (
    <div className="flex h-screen bg-cream overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 flex flex-col bg-charcoal-700 text-white">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-charcoal-600">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gold-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-charcoal-700" />
            </div>
            <div>
              <div className="font-heading font-bold text-base leading-tight">Blossom</div>
              <div className="text-xs text-charcoal-300 truncate max-w-[120px]">
                {salon?.name ?? user?.name}
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-thin">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                  transition-all duration-150 group relative
                  ${active
                    ? 'bg-gold-400 text-charcoal-700'
                    : 'text-charcoal-300 hover:bg-charcoal-600 hover:text-white'
                  }
                `}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="text-xs">{item.badge}</span>
                )}
                {active && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 rounded-xl bg-gold-400 -z-10"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-3 pb-4 space-y-0.5 border-t border-charcoal-600 pt-3">
          <Link href="/dashboard/settings"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-charcoal-300 hover:bg-charcoal-600 hover:text-white transition-all">
            <Settings className="w-4 h-4" />
            Settings
          </Link>
          <button
            onClick={() => { logout(); router.push('/login'); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-charcoal-300 hover:bg-red-900/40 hover:text-red-300 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 shrink-0 bg-white border-b border-blush-100 flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-2 text-charcoal-400 text-sm">
            <Clock className="w-4 h-4" />
            <span>{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-xl hover:bg-blush-100 transition-colors">
              <Bell className="w-4 h-4 text-charcoal-400" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gold-100 flex items-center justify-center text-gold-600 font-semibold text-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium text-charcoal-600">{user?.name}</span>
            </div>
          </div>
        </header>

        {/* Trial banner */}
        <TrialBanner />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
