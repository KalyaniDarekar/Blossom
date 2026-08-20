'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, Building2, Sparkles, CheckCircle } from 'lucide-react';
import { authApi, salonApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import toast from 'react-hot-toast';

export default function SignupPage() {
  const router = useRouter();
  const { setAuth, setSalon } = useAuthStore();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    salonName: '',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.signup(form);
      const { token, user } = res.data.data;
      setAuth(token, user);

      const salonRes = await salonApi.get();
      setSalon(salonRes.data.data);

      toast.success('Account created! Let\'s set up your salon 🌸');
      router.push('/onboarding');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Signup failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const perks = [
    '7-day free trial, no credit card required',
    'AI-powered customer retention engine',
    'Unlimited appointments & billing',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blush-100 via-cream to-blush-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-charcoal-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-gold-400" />
            </div>
            <span className="font-heading font-bold text-2xl text-charcoal-700">Blossom</span>
          </div>
          <h1 className="text-2xl font-heading font-bold text-charcoal-700">Start your free trial</h1>
          <p className="text-charcoal-400 mt-1 text-sm">7 days free. No credit card needed.</p>
        </div>

        {/* Perks */}
        <div className="flex flex-col gap-1.5 mb-6">
          {perks.map((perk, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className="flex items-center gap-2 text-sm text-charcoal-500"
            >
              <CheckCircle className="w-4 h-4 text-gold-400 shrink-0" />
              {perk}
            </motion.div>
          ))}
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Your Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-300" />
                  <input
                    type="text"
                    className="input pl-10"
                    placeholder="Priya Sharma"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label">Salon Name</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-300" />
                  <input
                    type="text"
                    className="input pl-10"
                    placeholder="Blossom Studio"
                    value={form.salonName}
                    onChange={(e) => setForm({ ...form, salonName: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-300" />
                <input
                  type="email"
                  className="input pl-10"
                  placeholder="you@yoursalon.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-300" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="input pl-10 pr-10"
                  placeholder="Min. 8 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-300 hover:text-charcoal-500"
                  onClick={() => setShowPwd(!showPwd)}
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.97 }}
              className="btn-gold w-full justify-center py-3 text-base disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-charcoal-700/30 border-t-charcoal-700 rounded-full animate-spin" />
                  Creating account…
                </span>
              ) : 'Start 7-Day Free Trial →'}
            </motion.button>
          </form>

          <p className="text-center text-sm text-charcoal-400 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-gold-500 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
