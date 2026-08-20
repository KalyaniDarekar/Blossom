'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Search, Plus, X, Phone, Mail, Calendar,
  ChevronRight, MessageCircle, TrendingDown
} from 'lucide-react';
import { customersApi } from '@/lib/api';
import type { Customer } from 'shared/types';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

function CustomerDrawer({ customer, onClose }: { customer: Customer; onClose: () => void }) {
  const [full, setFull] = useState<Customer & { appointments?: unknown[] } | null>(null);

  useEffect(() => {
    customersApi.get(customer.id).then((r) => setFull(r.data.data));
  }, [customer.id]);

  const vp = full?.visitPattern ?? customer.visitPattern;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div className="absolute inset-0 bg-charcoal-900/40 backdrop-blur-sm" onClick={onClose} />
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="relative w-full max-w-md bg-white h-full shadow-2xl overflow-y-auto z-10"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading font-bold text-xl text-charcoal-700">Customer Profile</h2>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-blush-100 transition-colors">
              <X className="w-5 h-5 text-charcoal-400" />
            </button>
          </div>

          {/* Avatar + name */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold-200 to-blush-200 flex items-center justify-center text-2xl font-bold text-charcoal-600">
              {customer.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-charcoal-700">{customer.name}</h3>
              <div className="flex items-center gap-3 mt-1">
                {customer.phone && (
                  <span className="flex items-center gap-1 text-xs text-charcoal-400">
                    <Phone className="w-3 h-3" /> {customer.phone}
                  </span>
                )}
                {customer.email && (
                  <span className="flex items-center gap-1 text-xs text-charcoal-400">
                    <Mail className="w-3 h-3" /> {customer.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Visit pattern */}
          {vp && (
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[
                { label: 'Total Visits', value: vp.totalVisits },
                { label: 'Avg Return', value: vp.avgReturnDays ? `${vp.avgReturnDays}d` : '—' },
                { label: 'Total Spent', value: `₹${Number(vp.totalRevenue).toLocaleString('en-IN')}` },
              ].map((s) => (
                <div key={s.label} className="bg-blush-50 rounded-2xl p-3 text-center">
                  <div className="font-heading font-bold text-lg text-charcoal-700">{s.value}</div>
                  <div className="text-xs text-charcoal-400">{s.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* Risk indicator */}
          {vp && vp.riskScore > 0.3 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-center gap-3 mb-6">
              <TrendingDown className="w-5 h-5 text-amber-500 shrink-0" />
              <div className="text-sm">
                <span className="font-semibold text-amber-700">At-risk customer</span>
                <span className="text-amber-600"> — {vp.daysOverdue} days past their usual cycle</span>
              </div>
            </div>
          )}

          {/* Notes */}
          {customer.notes && (
            <div className="mb-6">
              <label className="label">Notes</label>
              <p className="text-sm text-charcoal-600 bg-blush-50 rounded-xl p-3">{customer.notes}</p>
            </div>
          )}

          {/* Visit history */}
          <div>
            <label className="label">Visit History</label>
            {!full ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => <div key={i} className="h-12 skeleton rounded-xl" />)}
              </div>
            ) : (full as { appointments?: Array<{
              id: string; startsAt: string; status: string;
              service?: { name: string }; staff?: { name: string };
              invoice?: { grandTotal: number }
            }> }).appointments?.length === 0 ? (
              <p className="text-sm text-charcoal-300 text-center py-4">No visits yet</p>
            ) : (
              <div className="space-y-2">
                {(full as { appointments?: Array<{
                  id: string; startsAt: string; status: string;
                  service?: { name: string }; staff?: { name: string };
                  invoice?: { grandTotal: number }
                }> }).appointments?.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 p-3 bg-blush-50 rounded-xl text-sm">
                    <Calendar className="w-4 h-4 text-charcoal-300 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-charcoal-600 truncate">{a.service?.name}</div>
                      <div className="text-xs text-charcoal-400">
                        {format(parseISO(a.startsAt), 'PP')} · {a.staff?.name}
                      </div>
                    </div>
                    {a.invoice && (
                      <span className="text-xs font-semibold text-green-600">
                        ₹{Number(a.invoice.grandTotal).toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.aside>
    </motion.div>
  );
}

function AddCustomerModal({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await customersApi.create(form);
      toast.success('Customer added!');
      onAdded();
    } catch {
      toast.error('Failed to add customer');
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
        <h3 className="font-heading font-bold text-charcoal-700 mb-5">Add Customer</h3>
        <form onSubmit={submit} className="space-y-3">
          <div><label className="label">Name *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className="label">Notes</label><textarea className="input resize-none" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <button type="submit" disabled={saving} className="btn-primary w-full justify-center py-3 disabled:opacity-60">
            {saving ? 'Saving…' : 'Add Customer'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Customer | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback((q?: string) => {
    setLoading(true);
    customersApi.list(q).then((r) => setCustomers(r.data.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSearch = (q: string) => {
    setSearch(q);
    const t = setTimeout(() => load(q || undefined), 300);
    return () => clearTimeout(t);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-charcoal-700">Customers</h1>
          <p className="text-charcoal-400 text-sm mt-0.5">{customers.length} customers</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-300" />
        <input
          className="input pl-10 max-w-sm"
          placeholder="Search by name, phone, email…"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      {/* Customer list */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(6)].map((_, i) => <div key={i} className="h-16 skeleton rounded-2xl" />)}
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-10 h-10 text-charcoal-200 mx-auto mb-3" />
            <p className="text-charcoal-400">{search ? `No customers matching "${search}"` : 'No customers yet. Add your first one!'}</p>
          </div>
        ) : (
          <div className="divide-y divide-blush-50">
            {customers.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => setSelected(c)}
                className="px-6 py-4 flex items-center gap-4 hover:bg-blush-50 cursor-pointer transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-100 to-blush-100 flex items-center justify-center font-semibold text-charcoal-600 shrink-0">
                  {c.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-charcoal-700 flex items-center gap-2">
                    {c.name}
                    {c.visitPattern && c.visitPattern.riskScore > 0.5 && (
                      <span className="badge bg-red-100 text-red-500 text-[10px]">At risk</span>
                    )}
                  </div>
                  <div className="text-xs text-charcoal-400 flex items-center gap-3 mt-0.5">
                    {c.phone && <span>{c.phone}</span>}
                    {c.visitPattern && <span>{c.visitPattern.totalVisits} visits · ₹{Number(c.visitPattern.totalRevenue).toLocaleString('en-IN')} spent</span>}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-charcoal-300" />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && <CustomerDrawer customer={selected} onClose={() => setSelected(null)} />}
        {showAdd && <AddCustomerModal onClose={() => setShowAdd(false)} onAdded={() => { load(); setShowAdd(false); }} />}
      </AnimatePresence>
    </div>
  );
}
