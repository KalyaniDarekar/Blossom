import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from 'shared/types';

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  salon: { name: string; trialEndsAt: string; subscriptionStatus: string } | null;
  setAuth: (token: string, user: AuthUser) => void;
  setSalon: (salon: { name: string; trialEndsAt: string; subscriptionStatus: string }) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  trialDaysLeft: () => number;
  isTrialActive: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      salon: null,
      setAuth: (token, user) => set({ token, user }),
      setSalon: (salon) => set({ salon }),
      logout: () => set({ token: null, user: null, salon: null }),
      isAuthenticated: () => !!get().token,
      trialDaysLeft: () => {
        const trialEndsAt = get().salon?.trialEndsAt;
        if (!trialEndsAt) return 0;
        const diff = new Date(trialEndsAt).getTime() - Date.now();
        return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
      },
      isTrialActive: () => {
        const status = get().salon?.subscriptionStatus;
        const daysLeft = get().trialDaysLeft();
        return status === 'TRIAL' && daysLeft > 0;
      },
    }),
    { name: 'blossom-auth' }
  )
);
