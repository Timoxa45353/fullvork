import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AdState {
  lastInterstitialShown: number | null;
  appLaunchCount: number;
  shouldShowInterstitial: () => boolean;
  recordInterstitialShown: () => void;
  incrementLaunchCount: () => void;
}

export const useAdStore = create<AdState>()(
  persist(
    (set, get) => ({
      lastInterstitialShown: null,
      appLaunchCount: 0,

      shouldShowInterstitial: () => {
        const { lastInterstitialShown, appLaunchCount } = get();
        
        // Show on first launch
        if (appLaunchCount === 0) return true;
        
        // Don't show if shown recently (less than 5 minutes ago)
        if (lastInterstitialShown) {
          const timeSinceLastAd = Date.now() - lastInterstitialShown;
          const fiveMinutes = 5 * 60 * 1000;
          if (timeSinceLastAd < fiveMinutes) return false;
        }
        
        // Show every 3rd app launch or return from background
        return appLaunchCount % 3 === 0;
      },

      recordInterstitialShown: () => set({
        lastInterstitialShown: Date.now()
      }),

      incrementLaunchCount: () => set((state) => ({
        appLaunchCount: state.appLaunchCount + 1
      }))
    }),
    {
      name: 'ad-storage',
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);