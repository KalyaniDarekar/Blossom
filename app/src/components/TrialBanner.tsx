'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Crown, X } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import UpgradeModal from './UpgradeModal';

export default function TrialBanner() {
  const { isTrialActive, trialDaysLeft, salon } = useAuthStore();
  const [dismissed, setDismissed] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);

  if (dismissed) return null;

  const daysLeft = trialDaysLeft();
  const trialActive = isTrialActive();
  const isExpired = salon?.subscriptionStatus === 'TRIAL' && daysLeft === 0;

  if (!trialActive && !isExpired) return null;

  const bgClass = isExpired
    ? 'bg-red-50 border-red-200 text-red-700'
    : daysLeft <= 2
    ? 'bg-amber-50 border-amber-200 text-amber-700'
    : 'bg-gold-50 border-gold-200 text-gold-700';

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className={`shrink-0 border-b ${bgClass} px-6 py-2 flex items-center justify-between text-sm`}
        >
          <div className="flex items-center gap-2">
            {isExpired ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <Crown className="w-4 h-4 shrink-0" />
            )}
            <span>
              {isExpired
                ? 'Your trial has ended. Upgrade to continue creating appointments and invoices.'
                : `You have ${daysLeft} day${daysLeft !== 1 ? 's' : ''} left in your free trial.`}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowUpgrade(true)}
              className="font-semibold underline underline-offset-2 hover:opacity-80 transition-opacity"
            >
              Upgrade now →
            </button>
            {!isExpired && (
              <button onClick={() => setDismissed(true)} className="hover:opacity-60 transition-opacity">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      <UpgradeModal isOpen={showUpgrade} onClose={() => setShowUpgrade(false)} />
    </>
  );
}
