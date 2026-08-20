'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Receipt, Plus, X, Check, Printer, IndianRupee, CheckCircle
} from 'lucide-react';
import { invoicesApi, appointmentsApi } from '@/lib/api';
import type { Invoice, Appointment } from 'shared/types';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

function SuccessAnimation() {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      className="flex flex-col items-center justify-center py-6"
    >
      <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
        <motion.div
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <CheckCircle className="w-10 h-10 text-green-500" />
        </motion.div>
      </div>
      <h3 className="font-heading font-bold text-xl text-charcoal-700">Payment Received!</h3>
      <p className="text-charcoal-400 text-sm mt-1">Invoice created successfully 🎉</p>
    </motion.div>
  );
}

function CreateInvoiceModal({
  appointment, onClose, onCreated
}: { appointment: Appointment; onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ discount: 0, tax: 0, paymentMethod: 'CASH' as 'CASH' | 'UPI' | 'CARD' | 'OTHER', notes: '' });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const baseTotal = Number(appointment.service?.price ?? 0);
  const afterDiscount = Math.max(0, baseTotal - form.discount);
  const grandTotal = afterDiscount * (1 + form.tax / 100);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await invoicesApi.create({
        appointmentId: appointment.id,
        ...form,
      });
      setSuccess(true);
      setTimeout(() => { onCreated(); }, 2000);
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Failed to create invoice');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-charcoal-900/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }}
        className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm z-10">
        <button onClick={onClose} className="absolute top-4 right-4 text-charcoal-300 hover:text-charcoal-600">
          <X className="w-5 h-5" />
        </button>

        <AnimatePresence mode="wait">
          {success ? (
            <SuccessAnimation />
          ) : (
            <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <h3 className="font-heading font-bold text-charcoal-700 mb-1">Create Invoice</h3>
              <p className="text-xs text-charcoal-400 mb-5">
                {appointment.customer?.name} · {appointment.service?.name}
              </p>

              <form onSubmit={submit} className="space-y-3">
                <div className="bg-blush-50 rounded-xl p-3 flex items-center justify-between">
                  <span className="text-sm text-charcoal-500">Service Price</span>
                  <span className="font-semibold text-charcoal-700">₹{baseTotal.toLocaleString('en-IN')}</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Discount (₹)</label>
                    <input type="number" className="input" value={form.discount}
                      onChange={(e) => setForm({ ...form, discount: parseFloat(e.target.value) || 0 })}
                      min={0} max={baseTotal} />
                  </div>
                  <div>
                    <label className="label">Tax (%)</label>
                    <input type="number" className="input" value={form.tax}
                      onChange={(e) => setForm({ ...form, tax: parseFloat(e.target.value) || 0 })}
                      min={0} max={100} />
                  </div>
                </div>

                <div>
                  <label className="label">Payment Method</label>
                  <select className="input" value={form.paymentMethod}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as 'CASH' | 'UPI' | 'CARD' | 'OTHER' })}>
                    <option value="CASH">💵 Cash</option>
                    <option value="UPI">📲 UPI</option>
                    <option value="CARD">💳 Card</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div className="bg-charcoal-700 rounded-xl p-3 flex items-center justify-between">
                  <span className="text-sm text-charcoal-200">Grand Total</span>
                  <span className="font-heading font-bold text-xl text-gold-400">₹{grandTotal.toFixed(2)}</span>
                </div>

                <button type="submit" disabled={saving} className="btn-gold w-full justify-center py-3 disabled:opacity-60">
                  {saving ? 'Processing…' : <><Check className="w-4 h-4" /> Confirm Payment</>}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [pendingAppts, setPendingAppts] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Appointment | null>(null);

  const load = useCallback(async () => {
    const today = new Date();
    const from = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30).toISOString();
    const to = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString();

    const [invRes, apptRes] = await Promise.all([
      invoicesApi.list(),
      appointmentsApi.list({ from, to }),
    ]);
    setInvoices(invRes.data.data);
    // Only show completed appointments without invoice
    const completedNoInvoice = (apptRes.data.data as Appointment[]).filter(
      (a) => a.status === 'COMPLETED' && !a.invoice
    );
    setPendingAppts(completedNoInvoice);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-charcoal-700">Billing & Invoices</h1>
        <p className="text-charcoal-400 text-sm mt-0.5">Manage payments and generate invoices</p>
      </div>

      {/* Pending billing */}
      {pendingAppts.length > 0 && (
        <div className="card border-amber-200 bg-amber-50">
          <h3 className="font-heading font-semibold text-amber-800 mb-3 flex items-center gap-2">
            <IndianRupee className="w-4 h-4" />
            Pending Billing ({pendingAppts.length})
          </h3>
          <div className="space-y-2">
            {pendingAppts.map((appt) => (
              <div key={appt.id} className="flex items-center gap-3 bg-white rounded-xl p-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-charcoal-700">{appt.customer?.name}</div>
                  <div className="text-xs text-charcoal-400">{appt.service?.name} · ₹{appt.service?.price}</div>
                </div>
                <button onClick={() => setSelected(appt)} className="btn-gold text-xs py-1.5 px-3">
                  <Plus className="w-3 h-3" /> Bill Now
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Invoice history */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-blush-100 flex items-center justify-between">
          <h3 className="font-heading font-semibold text-charcoal-700">Invoice History</h3>
          <span className="badge-gold">{invoices.length} total</span>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(4)].map((_, i) => <div key={i} className="h-14 skeleton rounded-2xl" />)}
          </div>
        ) : invoices.length === 0 ? (
          <div className="p-12 text-center">
            <Receipt className="w-10 h-10 text-charcoal-200 mx-auto mb-3" />
            <p className="text-charcoal-400">No invoices yet. Complete an appointment to bill.</p>
          </div>
        ) : (
          <div className="divide-y divide-blush-50">
            {invoices.map((inv, i) => (
              <motion.div
                key={inv.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="px-6 py-4 flex items-center gap-4"
              >
                <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-charcoal-700 text-sm">
                    {inv.appointment?.customer?.name ?? 'Customer'} · {inv.invoiceNumber}
                  </div>
                  <div className="text-xs text-charcoal-400 mt-0.5">
                    {inv.appointment?.service?.name} · {format(parseISO(inv.createdAt), 'PP')} · {inv.paymentMethod}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-heading font-bold text-charcoal-700">₹{Number(inv.grandTotal).toLocaleString('en-IN')}</div>
                  <div className="text-xs text-green-600 font-medium">{inv.status}</div>
                </div>
                <button className="btn-ghost p-2 text-charcoal-300">
                  <Printer className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <CreateInvoiceModal
            appointment={selected}
            onClose={() => setSelected(null)}
            onCreated={() => { load(); setSelected(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
