'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserCheck, Plus, X, Pencil, Trash2, Clock } from 'lucide-react';
import { staffApi } from '@/lib/api';
import type { Staff } from 'shared/types';
import toast from 'react-hot-toast';

const COLORS = ['#c9a84c', '#f7a8b0', '#7ec8c8', '#a8d8a8', '#c9b8e8', '#f0c080'];

function StaffCard({ member, onEdit, onDelete }: { member: Staff; onEdit: () => void; onDelete: () => void }) {
  const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
  const wh = member.workingHours as Record<string, { start: string; end: string }>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-hover"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg"
            style={{ backgroundColor: member.color }}
          >
            {member.name.charAt(0)}
          </div>
          <div>
            <div className="font-heading font-semibold text-charcoal-700">{member.name}</div>
            <div className="text-xs text-charcoal-400 capitalize">{member.role.toLowerCase()}</div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-blush-100 text-charcoal-300 hover:text-charcoal-600 transition-colors">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-red-50 text-charcoal-300 hover:text-red-500 transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {member.phone && (
        <div className="text-xs text-charcoal-400 mb-3">{member.phone}</div>
      )}

      {/* Working hours */}
      <div>
        <div className="text-xs font-medium text-charcoal-400 mb-2 flex items-center gap-1">
          <Clock className="w-3 h-3" /> Working Hours
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {days.map((day) => {
            const hours = wh[day];
            return (
              <div key={day} className="text-center">
                <div className="text-[9px] font-medium text-charcoal-300 uppercase">{day.slice(0, 1)}</div>
                <div className={`mt-0.5 w-full h-1 rounded-full ${hours ? '' : 'bg-blush-100'}`}
                  style={{ backgroundColor: hours ? member.color : undefined, opacity: hours ? 0.7 : 1 }} />
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function StaffModal({
  member, onClose, onSaved
}: { member?: Staff; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: member?.name ?? '',
    role: member?.role ?? 'STYLIST' as 'STYLIST' | 'RECEPTIONIST',
    phone: member?.phone ?? '',
    color: member?.color ?? COLORS[0],
  });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (member) {
        await staffApi.update(member.id, form);
        toast.success('Staff updated');
      } else {
        await staffApi.create(form);
        toast.success('Staff member added');
      }
      onSaved();
    } catch {
      toast.error('Failed to save');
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
        <h3 className="font-heading font-bold text-charcoal-700 mb-5">
          {member ? 'Edit Staff' : 'Add Staff Member'}
        </h3>
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Name *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div>
            <label className="label">Role</label>
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as 'STYLIST' | 'RECEPTIONIST' })}>
              <option value="STYLIST">Stylist</option>
              <option value="RECEPTIONIST">Receptionist</option>
              <option value="OWNER">Owner</option>
            </select>
          </div>
          <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div>
            <label className="label">Calendar Color</label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button key={c} type="button" onClick={() => setForm({ ...form, color: c })}
                  className={`w-7 h-7 rounded-full transition-all ${form.color === c ? 'ring-2 ring-offset-2 ring-charcoal-700 scale-110' : ''}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full justify-center py-3 disabled:opacity-60">
            {saving ? 'Saving…' : member ? 'Save Changes' : 'Add Member'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; member?: Staff }>({ open: false });

  const load = useCallback(() => {
    staffApi.list().then((r) => setStaff(r.data.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this staff member?')) return;
    await staffApi.delete(id);
    toast.success('Staff member removed');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-charcoal-700">Staff</h1>
          <p className="text-charcoal-400 text-sm mt-0.5">{staff.length} active team members</p>
        </div>
        <button onClick={() => setModal({ open: true })} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Staff
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="card h-44 skeleton" />)}
        </div>
      ) : staff.length === 0 ? (
        <div className="card text-center py-12">
          <UserCheck className="w-10 h-10 text-charcoal-200 mx-auto mb-3" />
          <p className="text-charcoal-400">No staff added yet. Add your first team member!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
          {staff.map((m) => (
            <StaffCard
              key={m.id}
              member={m}
              onEdit={() => setModal({ open: true, member: m })}
              onDelete={() => handleDelete(m.id)}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {modal.open && (
          <StaffModal
            member={modal.member}
            onClose={() => setModal({ open: false })}
            onSaved={() => { load(); setModal({ open: false }); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
