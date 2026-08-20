'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, ChevronLeft, ChevronRight, Plus, X,
  Clock, User, Scissors, Check, Ban
} from 'lucide-react';
import {
  format, startOfWeek, addDays, isSameDay, parseISO,
  startOfDay, endOfDay, addWeeks, subWeeks
} from 'date-fns';
import { appointmentsApi, staffApi, servicesApi, customersApi } from '@/lib/api';
import type { Appointment, Staff, Service, Customer } from 'shared/types';
import toast from 'react-hot-toast';

const STATUS_COLORS: Record<string, string> = {
  SCHEDULED: 'bg-blue-100 text-blue-700 border-blue-200',
  IN_PROGRESS: 'bg-amber-100 text-amber-700 border-amber-200',
  COMPLETED: 'bg-green-100 text-green-700 border-green-200',
  CANCELLED: 'bg-charcoal-100 text-charcoal-400 border-charcoal-200',
  NO_SHOW: 'bg-red-100 text-red-600 border-red-200',
};

function AppointmentCard({ appt, onStatusChange }: { appt: Appointment; onStatusChange: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <motion.div
        layout
        whileHover={{ scale: 1.02 }}
        onClick={() => setOpen(true)}
        className={`rounded-xl border p-2.5 cursor-pointer text-xs ${STATUS_COLORS[appt.status] ?? ''}`}
      >
        <div className="font-semibold truncate">{appt.customer?.name}</div>
        <div className="truncate opacity-80">{appt.service?.name}</div>
        <div className="flex items-center gap-1 mt-0.5 opacity-70">
          <Clock className="w-3 h-3" />
          {format(parseISO(appt.startsAt), 'h:mm a')}
        </div>
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-charcoal-900/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm z-10"
            >
              <button onClick={() => setOpen(false)} className="absolute top-4 right-4 text-charcoal-300 hover:text-charcoal-600">
                <X className="w-5 h-5" />
              </button>
              <h3 className="font-heading font-bold text-charcoal-700 mb-4">Appointment Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-charcoal-400" />
                  <span className="font-medium">{appt.customer?.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Scissors className="w-4 h-4 text-charcoal-400" />
                  <span>{appt.service?.name} · {appt.service?.durationMins} mins · ₹{appt.service?.price}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-charcoal-400" />
                  <span>Stylist: {appt.staff?.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-charcoal-400" />
                  <span>{format(parseISO(appt.startsAt), 'PPpp')}</span>
                </div>
                <div className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[appt.status]}`}>
                  {appt.status}
                </div>
              </div>
              {appt.status === 'SCHEDULED' && (
                <div className="flex gap-2 mt-5">
                  <button className="btn-primary flex-1 justify-center text-sm py-2"
                    onClick={async () => {
                      await appointmentsApi.updateStatus(appt.id, 'COMPLETED');
                      onStatusChange(); setOpen(false);
                      toast.success('Marked as completed');
                    }}>
                    <Check className="w-4 h-4" /> Complete
                  </button>
                  <button className="btn-ghost flex-1 justify-center text-sm py-2 text-red-500 hover:bg-red-50"
                    onClick={async () => {
                      await appointmentsApi.cancel(appt.id);
                      onStatusChange(); setOpen(false);
                      toast.success('Appointment cancelled');
                    }}>
                    <Ban className="w-4 h-4" /> Cancel
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function BookingModal({
  onClose, onCreated, staff, services, customers
}: {
  onClose: () => void; onCreated: () => void;
  staff: Staff[]; services: Service[]; customers: Customer[];
}) {
  const [form, setForm] = useState({
    customerId: '', staffId: '', serviceId: '', date: format(new Date(), 'yyyy-MM-dd'),
    time: '10:00', isWalkIn: false,
  });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const startsAt = new Date(`${form.date}T${form.time}:00`).toISOString();
      await appointmentsApi.create({ ...form, startsAt });
      toast.success('Appointment booked! 🎉');
      onCreated();
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Failed to book');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-charcoal-900/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95 }}
        className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm z-10"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-charcoal-300 hover:text-charcoal-600">
          <X className="w-5 h-5" />
        </button>
        <h3 className="font-heading font-bold text-charcoal-700 mb-5">New Appointment</h3>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label">Customer</label>
            <select className="input" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required>
              <option value="">Select customer…</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Stylist</label>
              <select className="input" value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })} required>
                <option value="">Select…</option>
                {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Service</label>
              <select className="input" value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })} required>
                <option value="">Select…</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.name} (₹{s.price})</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date</label>
              <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </div>
            <div>
              <label className="label">Time</label>
              <input type="time" className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-sm text-charcoal-600 pt-1">
            <input type="checkbox" checked={form.isWalkIn} onChange={(e) => setForm({ ...form, isWalkIn: e.target.checked })} className="rounded" />
            Walk-in customer
          </label>
          <button type="submit" disabled={saving} className="btn-primary w-full justify-center py-3 disabled:opacity-60">
            {saving ? 'Booking…' : 'Book Appointment'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function AppointmentsPage() {
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const load = useCallback(async () => {
    const from = startOfDay(weekStart).toISOString();
    const to = endOfDay(days[6]!).toISOString();
    const [apptRes, staffRes, svcRes, custRes] = await Promise.all([
      appointmentsApi.list({ from, to }),
      staffApi.list(),
      servicesApi.list(),
      customersApi.list(),
    ]);
    setAppointments(apptRes.data.data);
    setStaff(staffRes.data.data);
    setServices(svcRes.data.data);
    setCustomers(custRes.data.data);
    setLoading(false);
  }, [weekStart]);

  useEffect(() => { load(); }, [load]);

  const apptsByDay = (day: Date) =>
    appointments.filter((a) => isSameDay(parseISO(a.startsAt), day));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-charcoal-700">Appointments</h1>
          <p className="text-charcoal-400 text-sm mt-0.5">
            Week of {format(weekStart, 'MMM d')} — {format(days[6]!, 'MMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button onClick={() => setWeekStart(subWeeks(weekStart, 1))} className="btn-ghost p-2">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))} className="btn-ghost text-sm px-3">
              Today
            </button>
            <button onClick={() => setWeekStart(addWeeks(weekStart, 1))} className="btn-ghost p-2">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> New Appointment
          </button>
        </div>
      </div>

      {/* Week calendar */}
      <div className="card p-0 overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-blush-100">
          {days.map((day) => (
            <div
              key={day.toISOString()}
              className={`p-3 text-center border-r border-blush-100 last:border-r-0 ${isSameDay(day, new Date()) ? 'bg-gold-50' : ''}`}
            >
              <div className="text-xs font-medium text-charcoal-400">{format(day, 'EEE')}</div>
              <div className={`text-lg font-heading font-bold mt-0.5 ${isSameDay(day, new Date()) ? 'text-gold-500' : 'text-charcoal-700'}`}>
                {format(day, 'd')}
              </div>
            </div>
          ))}
        </div>

        {/* Appointments grid */}
        <div className="grid grid-cols-7">
          {days.map((day) => {
            const dayAppts = apptsByDay(day);
            return (
              <div
                key={day.toISOString()}
                className={`min-h-[200px] p-2 border-r border-blush-50 last:border-r-0 space-y-2 ${isSameDay(day, new Date()) ? 'bg-gold-50/30' : ''}`}
              >
                {loading ? (
                  <div className="space-y-2">
                    {[...Array(2)].map((_, i) => <div key={i} className="h-14 skeleton rounded-xl" />)}
                  </div>
                ) : dayAppts.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <span className="text-xs text-charcoal-200">No appointments</span>
                  </div>
                ) : (
                  dayAppts.map((appt) => (
                    <AppointmentCard key={appt.id} appt={appt} onStatusChange={load} />
                  ))
                )}
              </div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <BookingModal
            onClose={() => setShowModal(false)}
            onCreated={() => { load(); setShowModal(false); }}
            staff={staff} services={services} customers={customers}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
