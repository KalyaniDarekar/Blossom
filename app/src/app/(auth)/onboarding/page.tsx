'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2, Users, Scissors, ChevronRight, ChevronLeft,
  Plus, Trash2, Sparkles, CheckCircle
} from 'lucide-react';
import { staffApi, servicesApi, salonApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 1, title: 'Salon Details', icon: Building2 },
  { id: 2, title: 'Add Services', icon: Scissors },
  { id: 3, title: 'Add Staff', icon: Users },
  { id: 4, title: 'All Done!', icon: CheckCircle },
];

interface ServiceItem { name: string; durationMins: number; price: string; category: string }
interface StaffItem { name: string; role: 'STYLIST' | 'RECEPTIONIST'; phone: string }

const DEFAULT_SERVICES: ServiceItem[] = [
  { name: 'Haircut', durationMins: 30, price: '300', category: 'Hair' },
  { name: 'Hair Colour', durationMins: 90, price: '1200', category: 'Hair' },
  { name: 'Facial', durationMins: 60, price: '800', category: 'Skin' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { setSalon } = useAuthStore();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  // Step 1 — Salon
  const [salonData, setSalonData] = useState({ address: '', phone: '' });

  // Step 2 — Services
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);

  // Step 3 — Staff
  const [staffList, setStaffList] = useState<StaffItem[]>([
    { name: '', role: 'STYLIST', phone: '' },
  ]);

  const addService = () =>
    setServices([...services, { name: '', durationMins: 30, price: '', category: '' }]);
  const removeService = (i: number) => setServices(services.filter((_, idx) => idx !== i));

  const addStaff = () =>
    setStaffList([...staffList, { name: '', role: 'STYLIST', phone: '' }]);
  const removeStaff = (i: number) => setStaffList(staffList.filter((_, idx) => idx !== i));

  const handleNext = async () => {
    if (step === 1) {
      // Save salon details
      try {
        const res = await salonApi.update(salonData);
        setSalon(res.data.data);
      } catch {
        toast.error('Failed to save salon details');
        return;
      }
    }
    if (step === 2) {
      // Create services
      setSaving(true);
      try {
        await Promise.all(
          services
            .filter((s) => s.name.trim())
            .map((s) =>
              servicesApi.create({ ...s, price: parseFloat(s.price) || 0 })
            )
        );
      } catch {
        toast.error('Failed to save services');
        setSaving(false);
        return;
      }
      setSaving(false);
    }
    if (step === 3) {
      // Create staff
      setSaving(true);
      try {
        await Promise.all(
          staffList
            .filter((s) => s.name.trim())
            .map((s) => staffApi.create(s as unknown as Record<string, unknown>))
        );
      } catch {
        toast.error('Failed to save staff');
        setSaving(false);
        return;
      }
      setSaving(false);
    }
    setStep((s) => s + 1);
  };

  const variants = {
    enter: { opacity: 0, x: 40 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -40 },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blush-100 via-cream to-blush-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-2xl bg-charcoal-700 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-gold-400" />
            </div>
            <span className="font-heading font-bold text-xl text-charcoal-700">Blossom</span>
          </div>
          <h1 className="text-2xl font-heading font-bold text-charcoal-700">Set up your salon</h1>
          <p className="text-charcoal-400 text-sm mt-1">Takes about 2 minutes</p>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const done = step > s.id;
            const active = step === s.id;
            return (
              <div key={s.id} className="flex items-center gap-2 flex-1">
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300
                  ${done ? 'bg-charcoal-700 text-white' : active ? 'bg-gold-400 text-charcoal-700' : 'bg-blush-100 text-charcoal-300'}
                `}>
                  {done ? <CheckCircle className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <span className={`text-xs font-medium hidden sm:block ${active ? 'text-charcoal-700' : 'text-charcoal-300'}`}>
                  {s.title}
                </span>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 rounded-full transition-all duration-500 ${step > s.id ? 'bg-charcoal-700' : 'bg-blush-200'}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Step content */}
        <div className="card min-h-[340px] relative overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              {/* Step 1 — Salon Details */}
              {step === 1 && (
                <div className="space-y-4">
                  <h2 className="font-heading font-bold text-lg text-charcoal-700">Tell us about your salon</h2>
                  <div>
                    <label className="label">Salon Address</label>
                    <input
                      className="input"
                      placeholder="123 MG Road, Mumbai"
                      value={salonData.address}
                      onChange={(e) => setSalonData({ ...salonData, address: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="label">Salon Phone</label>
                    <input
                      className="input"
                      placeholder="+91 98765 43210"
                      value={salonData.phone}
                      onChange={(e) => setSalonData({ ...salonData, phone: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {/* Step 2 — Services */}
              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="font-heading font-bold text-lg text-charcoal-700">Your services</h2>
                  <p className="text-charcoal-400 text-sm">We&apos;ve added some defaults — edit or add more.</p>
                  <div className="space-y-3 max-h-52 overflow-y-auto scrollbar-thin pr-1">
                    {services.map((svc, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-12 gap-2 items-center"
                      >
                        <input className="input col-span-4" placeholder="Service name" value={svc.name}
                          onChange={(e) => { const s = [...services]; s[i]!.name = e.target.value; setServices(s); }} />
                        <input className="input col-span-3" placeholder="Price ₹" type="number" value={svc.price}
                          onChange={(e) => { const s = [...services]; s[i]!.price = e.target.value; setServices(s); }} />
                        <input className="input col-span-3" placeholder="Mins" type="number" value={svc.durationMins}
                          onChange={(e) => { const s = [...services]; s[i]!.durationMins = parseInt(e.target.value); setServices(s); }} />
                        <button onClick={() => removeService(i)} className="col-span-2 flex justify-center text-charcoal-300 hover:text-red-400 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                  <button onClick={addService} className="btn-ghost text-sm">
                    <Plus className="w-4 h-4" /> Add service
                  </button>
                </div>
              )}

              {/* Step 3 — Staff */}
              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="font-heading font-bold text-lg text-charcoal-700">Add your team</h2>
                  <p className="text-charcoal-400 text-sm">You can always add more later.</p>
                  <div className="space-y-3 max-h-52 overflow-y-auto scrollbar-thin pr-1">
                    {staffList.map((st, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-12 gap-2 items-center">
                        <input className="input col-span-4" placeholder="Staff name" value={st.name}
                          onChange={(e) => { const s = [...staffList]; s[i]!.name = e.target.value; setStaffList(s); }} />
                        <select className="input col-span-4" value={st.role}
                          onChange={(e) => { const s = [...staffList]; s[i]!.role = e.target.value as 'STYLIST' | 'RECEPTIONIST'; setStaffList(s); }}>
                          <option value="STYLIST">Stylist</option>
                          <option value="RECEPTIONIST">Receptionist</option>
                        </select>
                        <input className="input col-span-3" placeholder="Phone" value={st.phone}
                          onChange={(e) => { const s = [...staffList]; s[i]!.phone = e.target.value; setStaffList(s); }} />
                        <button onClick={() => removeStaff(i)} className="col-span-1 flex justify-center text-charcoal-300 hover:text-red-400 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                  <button onClick={addStaff} className="btn-ghost text-sm">
                    <Plus className="w-4 h-4" /> Add team member
                  </button>
                </div>
              )}

              {/* Step 4 — Done */}
              {step === 4 && (
                <div className="flex flex-col items-center justify-center py-8 text-center gap-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                    className="w-20 h-20 rounded-full bg-gold-100 flex items-center justify-center"
                  >
                    <CheckCircle className="w-10 h-10 text-gold-400" />
                  </motion.div>
                  <h2 className="font-heading font-bold text-2xl text-charcoal-700">You&apos;re all set! 🌸</h2>
                  <p className="text-charcoal-400 max-w-xs">Your salon is ready. Let&apos;s go to your dashboard and start managing appointments.</p>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    className="btn-gold px-8 py-3 text-base"
                    onClick={() => router.push('/dashboard')}
                  >
                    Go to Dashboard →
                  </motion.button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        {step < 4 && (
          <div className="flex justify-between mt-6">
            {step > 1 ? (
              <button className="btn-ghost" onClick={() => setStep((s) => s - 1)}>
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            ) : <div />}
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={saving}
              className="btn-primary disabled:opacity-60"
              onClick={handleNext}
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving…
                </span>
              ) : step === 3 ? (
                <>Finish setup <CheckCircle className="w-4 h-4" /></>
              ) : (
                <>Next <ChevronRight className="w-4 h-4" /></>
              )}
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}
