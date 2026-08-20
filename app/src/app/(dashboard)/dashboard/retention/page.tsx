'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, AlertTriangle, MessageCircle, Send,
  Copy, Check, TrendingDown, IndianRupee, Loader2
} from 'lucide-react';
import { retentionApi } from '@/lib/api';
import toast from 'react-hot-toast';

interface AtRiskEntry {
  customer: { id: string; name: string; phone?: string; email?: string };
  visitPattern: {
    riskScore: number; avgReturnDays?: number; daysOverdue?: number;
    totalVisits: number; lastVisitAt?: string;
  };
  lastService: string;
  lastStylist: string;
  revenueAtRisk: number;
}

interface Summary {
  count: number;
  totalRevenueAtRisk: number;
}

function RiskGauge({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const color = score > 0.7 ? '#ef4444' : score > 0.5 ? '#f59e0b' : '#c9a84c';
  const circumference = 2 * Math.PI * 28;
  const strokeDashoffset = circumference * (1 - score);

  return (
    <div className="relative w-16 h-16">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="28" fill="none" stroke="#f0d0d0" strokeWidth="6" />
        <motion.circle
          cx="32" cy="32" r="28" fill="none"
          stroke={color} strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold" style={{ color }}>{pct}%</span>
      </div>
    </div>
  );
}

function MessageDraftModal({
  entry, onClose
}: { entry: AtRiskEntry; onClose: () => void }) {
  const [channel, setChannel] = useState<'whatsapp' | 'sms' | 'email'>('whatsapp');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generate = useCallback(async () => {
    setLoading(true);
    setMessage('');
    try {
      const res = await retentionApi.generateMessage(entry.customer.id, channel);
      setMessage(res.data.data.message);
    } catch {
      toast.error('Failed to generate message');
    } finally {
      setLoading(false);
    }
  }, [entry.customer.id, channel]);

  useEffect(() => { generate(); }, [generate]);

  const copy = () => {
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copied to clipboard!');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="absolute inset-0 bg-charcoal-900/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 z-10"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-2xl bg-gold-100 flex items-center justify-center">
            <MessageCircle className="w-5 h-5 text-gold-500" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-charcoal-700">AI Win-Back Message</h3>
            <p className="text-xs text-charcoal-400">For {entry.customer.name}</p>
          </div>
        </div>

        {/* Channel selector */}
        <div className="flex gap-2 mb-4">
          {(['whatsapp', 'sms', 'email'] as const).map((ch) => (
            <button
              key={ch}
              onClick={() => setChannel(ch)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                channel === ch ? 'bg-charcoal-700 text-white' : 'bg-blush-50 text-charcoal-500 hover:bg-blush-100'
              }`}
            >
              {ch === 'whatsapp' ? '💬 WhatsApp' : ch === 'sms' ? '📱 SMS' : '✉️ Email'}
            </button>
          ))}
          <button onClick={generate} className="ml-auto btn-ghost text-xs py-1 px-2">
            Regenerate
          </button>
        </div>

        {/* Message area */}
        <div className="bg-blush-50 rounded-2xl p-4 min-h-[140px] relative">
          {loading ? (
            <div className="flex items-center justify-center h-28 gap-2 text-charcoal-400">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">Claude is drafting your message…</span>
            </div>
          ) : (
            <p className="text-sm text-charcoal-600 leading-relaxed whitespace-pre-wrap">{message}</p>
          )}
        </div>

        <div className="flex gap-3 mt-4">
          <button onClick={copy} disabled={loading || !message} className="btn-ghost flex-1 justify-center disabled:opacity-40">
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy message'}
          </button>
          <button
            disabled={loading || !message}
            className="btn-gold flex-1 justify-center disabled:opacity-40"
            onClick={() => {
              if (entry.customer.phone) {
                window.open(`https://wa.me/${entry.customer.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`);
              } else {
                toast.error('No phone number on file for this customer');
              }
            }}
          >
            <Send className="w-4 h-4" />
            Send via WhatsApp
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function RetentionPage() {
  const [data, setData] = useState<{ atRisk: AtRiskEntry[]; summary: Summary } | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<AtRiskEntry | null>(null);

  useEffect(() => {
    retentionApi.atRisk().then((r) => setData(r.data.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-charcoal-700 flex items-center gap-2">
          <Heart className="w-6 h-6 text-red-400" />
          Retention Intelligence
        </h1>
        <p className="text-charcoal-400 text-sm mt-0.5">
          AI-powered insights on customers who may not return — ranked by revenue value
        </p>
      </div>

      {/* Summary cards */}
      {data && (
        <div className="grid grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="card flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <div className="text-3xl font-heading font-bold text-charcoal-700">{data.summary.count}</div>
              <div className="text-sm text-charcoal-400">At-risk customers</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="card flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center">
              <IndianRupee className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <div className="text-3xl font-heading font-bold text-charcoal-700">
                ₹{(data.summary.totalRevenueAtRisk).toLocaleString('en-IN')}
              </div>
              <div className="text-sm text-charcoal-400">Revenue at risk this week</div>
            </div>
          </motion.div>
        </div>
      )}

      {/* At-risk list */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-blush-100 flex items-center justify-between">
          <h3 className="font-heading font-semibold text-charcoal-700">At-Risk Customers</h3>
          <span className="badge-gold">Ranked by revenue</span>
        </div>

        {loading ? (
          <div className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 skeleton rounded-2xl" />
            ))}
          </div>
        ) : !data?.atRisk.length ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-green-400" />
            </div>
            <h3 className="font-heading font-semibold text-charcoal-700 mb-1">Great news!</h3>
            <p className="text-charcoal-400 text-sm">No at-risk customers detected right now. Keep it up! 🌸</p>
          </div>
        ) : (
          <div className="divide-y divide-blush-50">
            {data.atRisk.map((entry, i) => (
              <motion.div
                key={entry.customer.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="px-6 py-4 flex items-center gap-4 hover:bg-blush-50 transition-colors"
              >
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-charcoal-100 flex items-center justify-center font-semibold text-charcoal-600 shrink-0">
                  {entry.customer.name.charAt(0)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-charcoal-700 truncate">{entry.customer.name}</div>
                  <div className="text-xs text-charcoal-400 flex items-center gap-3 mt-0.5">
                    <span>Last: {entry.lastService}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <TrendingDown className="w-3 h-3 text-red-400" />
                      {entry.visitPattern.daysOverdue ?? 0} days overdue
                    </span>
                    <span>•</span>
                    <span>Avg cycle: {entry.visitPattern.avgReturnDays} days</span>
                  </div>
                </div>

                {/* Revenue at risk */}
                <div className="text-right shrink-0 hidden sm:block">
                  <div className="text-sm font-semibold text-charcoal-700">₹{Math.round(entry.revenueAtRisk).toLocaleString('en-IN')}</div>
                  <div className="text-xs text-charcoal-400">at risk</div>
                </div>

                {/* Risk gauge */}
                <RiskGauge score={entry.visitPattern.riskScore} />

                {/* Action */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelected(entry)}
                  className="btn-gold shrink-0 text-xs py-2 px-3"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Send Message
                </motion.button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* AI Engine explainer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="card bg-charcoal-700 text-white border-none"
      >
        <h3 className="font-heading font-semibold mb-4">How the AI Retention Engine Works</h3>
        <div className="grid grid-cols-3 gap-6">
          {[
            { step: '01', title: 'Visit Pattern Tracked', desc: 'Every completed appointment updates the customer\'s personal visit pattern' },
            { step: '02', title: 'Pattern Learned', desc: 'We calculate their average return cycle (e.g., every 5 weeks) from their own history' },
            { step: '03', title: 'At-Risk Alert + Message', desc: 'When they exceed their personal cycle, Claude drafts a personalized win-back message' },
          ].map((s) => (
            <div key={s.step} className="flex gap-3">
              <div className="text-3xl font-heading font-bold text-gold-400/30">{s.step}</div>
              <div>
                <div className="font-semibold text-sm mb-1">{s.title}</div>
                <div className="text-xs text-charcoal-300 leading-relaxed">{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Message modal */}
      <AnimatePresence>
        {selected && (
          <MessageDraftModal entry={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
