'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Check } from 'lucide-react';
import { PRICING_TIERS } from 'shared/types';
import { useState } from 'react';
import { subscriptionApi } from '@/lib/api';
import toast from 'react-hot-toast';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function UpgradeModal({ isOpen, onClose }: Props) {
  const [yearly, setYearly] = useState(false);

  if (!isOpen) return null;

  const handleUpgrade = async (plan: string) => {
    try {
      const res = await subscriptionApi.createOrder({ plan, yearly });
      const order = res.data.data;

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "Blossom",
        description: `Upgrade to ${plan} Plan`,
        order_id: order.id,
        handler: async function (response: any) {
          try {
            await subscriptionApi.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              plan,
            });
            toast.success("Successfully upgraded plan!");
            onClose();
            // Optional: window.location.reload() to refresh user session
          } catch (err) {
            toast.error("Payment verification failed");
          }
        },
        theme: { color: "#c9a84c" }
      };

      const rzp1 = new (window as any).Razorpay(options);
      rzp1.on('payment.failed', function (response: any) {
        toast.error(response.error.description);
      });
      rzp1.open();
    } catch (err) {
      toast.error("Failed to initiate checkout");
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-charcoal-900/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl p-8 z-10"
        >
          <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-xl hover:bg-blush-100 transition-colors">
            <X className="w-5 h-5 text-charcoal-400" />
          </button>

          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-gold-400" />
              <span className="font-heading font-bold text-xl text-charcoal-700">Upgrade Blossom</span>
            </div>
            <p className="text-charcoal-400 text-sm">Choose the plan that fits your salon</p>

            {/* Toggle */}
            <div className="inline-flex items-center gap-3 mt-4 bg-blush-50 rounded-xl p-1">
              <button
                onClick={() => setYearly(false)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${!yearly ? 'bg-white shadow-sm text-charcoal-700' : 'text-charcoal-400'}`}
              >
                Monthly
              </button>
              <button
                onClick={() => setYearly(true)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${yearly ? 'bg-white shadow-sm text-charcoal-700' : 'text-charcoal-400'}`}
              >
                Yearly <span className="text-green-600 font-semibold">–20%</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {PRICING_TIERS.map((tier) => (
              <motion.div
                key={tier.name}
                whileHover={{ y: -4, boxShadow: '0 8px 40px rgba(26,26,46,0.14)' }}
                transition={{ duration: 0.2 }}
                className={`rounded-2xl p-5 border-2 transition-all relative ${
                  tier.highlighted
                    ? 'border-gold-400 bg-charcoal-700 text-white'
                    : 'border-blush-200 bg-white'
                }`}
              >
                {tier.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold-400 text-charcoal-700 text-xs font-bold px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <div className={`font-heading font-bold text-lg mb-1 ${tier.highlighted ? 'text-white' : 'text-charcoal-700'}`}>
                  {tier.label}
                </div>
                <div className="mb-4">
                  <span className={`text-3xl font-heading font-bold ${tier.highlighted ? 'text-gold-400' : 'text-charcoal-700'}`}>
                    ₹{yearly ? tier.yearlyPrice : tier.monthlyPrice}
                  </span>
                  <span className={`text-sm ${tier.highlighted ? 'text-charcoal-300' : 'text-charcoal-400'}`}>/mo</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {tier.features.map((f) => (
                    <li key={f} className={`flex items-start gap-2 text-sm ${tier.highlighted ? 'text-charcoal-200' : 'text-charcoal-500'}`}>
                      <Check className={`w-4 h-4 shrink-0 mt-0.5 ${tier.highlighted ? 'text-gold-400' : 'text-green-500'}`} />
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => handleUpgrade(tier.name)}
                  className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all active:scale-95 ${
                    tier.highlighted
                      ? 'bg-gold-400 text-charcoal-700 hover:bg-gold-300'
                      : 'bg-charcoal-700 text-white hover:bg-charcoal-600'
                  }`}
                >
                  Choose {tier.label}
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
