import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { User, Mission } from '@/types';
import { MISSIONS } from '@/constants/missions';
import { playHapticFeedback } from '@/constants/animations';

interface UserState {
  user: User;
  missions: Mission[];
  nickname: string | null;
  usedPromoCodes: string[];
  
  // Actions
  setNickname: (nickname: string) => void;
  addTomatoes: (amount: number) => void;
  recordAdWatched: () => void;
  canWatchAd: () => boolean;
  claimDailyReward: () => boolean;
  completeMission: (missionId: string) => void;
  processReferralCode: (code: string) => boolean;
  addReferral: () => void;
  hasUsedPromoCode: (code: string) => boolean;
  addUsedPromoCode: (code: string) => void;
  getUserLevel: () => { level: string; progress: number };
  canWithdraw: () => boolean;
  processWithdrawal: (amount: number, method: string, details: any) => void;
}

// Generate unique referral code
const generateReferralCode = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: {
        id: 'user1',
        balance: 0,
        adsWatched: 0,
        adsWatchedToday: 0,
        lastAdWatched: null,
        lastDailyReward: null,
        totalTomatoes: 0,
        referrals: 0,
        level1Earnings: 0,
        level2Earnings: 0,
        completedMissions: [],
        lastWithdrawal: null,
        referralCode: generateReferralCode()
      },
      missions: MISSIONS,
      nickname: null,
      usedPromoCodes: [],

      setNickname: (nickname: string) => set({ nickname }),

      addTomatoes: (amount: number) => set((state) => {
        const nextTotal = state.user.totalTomatoes + (amount > 0 ? amount : 0);
        return {
          user: {
            ...state.user,
            balance: state.user.balance + amount,
            totalTomatoes: nextTotal,
          },
          missions: state.missions.map(m => {
            if (m.id === 'tomatoes5000') {
              const newProgress = Math.min(m.target, nextTotal);
              return { ...m, progress: newProgress, completed: m.completed || newProgress >= m.target };
            }
            return m;
          })
        };
      }),

      recordAdWatched: () => set((state) => {
        const nextAdsWatched = state.user.adsWatched + 1;
        const nextBalance = state.user.balance + 2;
        const nextTotal = state.user.totalTomatoes + 2;
        return {
          user: {
            ...state.user,
            balance: nextBalance,
            totalTomatoes: nextTotal,
            adsWatched: nextAdsWatched,
            adsWatchedToday: state.user.adsWatchedToday + 1,
            lastAdWatched: Date.now()
          },
          missions: state.missions.map(m => {
            if (m.id === 'ads100') {
              const newProgress = Math.min(m.target, (m.progress ?? 0) + 1);
              return { ...m, progress: newProgress, completed: m.completed || newProgress >= m.target };
            }
            if (m.id === 'tomatoes5000') {
              const newProgress = Math.min(m.target, nextTotal);
              return { ...m, progress: newProgress, completed: m.completed || newProgress >= m.target };
            }
            return m;
          })
        };
      }),

      canWatchAd: () => {
        const { user } = get();
        if (user.adsWatchedToday >= 500) return false;
        if (!user.lastAdWatched) return true;
        return Date.now() - user.lastAdWatched >= 30000; // 30 seconds
      },

      claimDailyReward: () => {
        const { user } = get();
        const now = Date.now();
        
        if (user.lastDailyReward) {
          const lastClaim = new Date(user.lastDailyReward);
          const nextClaim = new Date(lastClaim.getTime() + 24 * 60 * 60 * 1000);
          if (now < nextClaim.getTime()) return false;
        }
        
        set((state) => {
          const nextTotal = state.user.totalTomatoes + 5;
          return ({
            user: {
              ...state.user,
              balance: state.user.balance + 5,
              totalTomatoes: nextTotal,
              lastDailyReward: now
            },
            missions: state.missions.map(m => {
              if (m.id === 'daily7') {
                const newProgress = Math.min(m.target, (m.progress ?? 0) + 1);
                return { ...m, progress: newProgress, completed: m.completed || newProgress >= m.target };
              }
              if (m.id === 'tomatoes5000') {
                const newProgress = Math.min(m.target, nextTotal);
                return { ...m, progress: newProgress, completed: m.completed || newProgress >= m.target };
              }
              return m;
            })
          });
        });
        
        return true;
      },

      completeMission: (missionId: string) => {
        const { missions } = get();
        const mission = missions.find(m => m.id === missionId);
        
        if (!mission) return;
        if (mission.completed) return;
        if (mission.progress < mission.target) {
          Alert.alert('Ещё рано', 'Сначала выполните условия миссии.');
          return;
        }
        
        set((state) => ({
          user: {
            ...state.user,
            balance: state.user.balance + mission.reward,
            totalTomatoes: state.user.totalTomatoes + mission.reward,
            completedMissions: [...state.user.completedMissions, missionId]
          },
          missions: state.missions.map(m => 
            m.id === missionId ? { ...m, completed: true } : m
          )
        }));
      },

      processReferralCode: (code: string) => {
        const { user, hasUsedPromoCode, addUsedPromoCode } = get();
        
        if (code === user.referralCode) {
          Alert.alert('Ошибка', 'Вы не можете использовать свой собственный реферальный код');
          return false;
        }

        if (hasUsedPromoCode(`REF_${code}`)) {
          Alert.alert('Ошибка', 'Этот реферальный код уже был использован');
          return false;
        }

        set((state) => ({
          user: {
            ...state.user,
            balance: state.user.balance + 25,
            totalTomatoes: state.user.totalTomatoes + 25
          }
        }));

        addUsedPromoCode(`REF_${code}`);

        Alert.alert(
          'Реферальный код активирован!',
          'Вы получили 25 TOMATOES в качестве бонуса.',
          [{ text: 'Отлично!' }]
        );

        return true;
      },

      addReferral: () => {
        set((state) => {
          const newReferrals = state.user.referrals + 1;
          const referralBonus = 20;
          const level1Bonus = Math.floor(referralBonus * 0.1);
          const level2Bonus = Math.floor(referralBonus * 0.05);
          const nextTotal = state.user.totalTomatoes + referralBonus;
          
          return {
            user: {
              ...state.user,
              referrals: newReferrals,
              balance: state.user.balance + referralBonus,
              totalTomatoes: nextTotal,
              level1Earnings: state.user.level1Earnings + level1Bonus,
              level2Earnings: state.user.level2Earnings + level2Bonus
            },
            missions: state.missions.map(m => {
              if (m.id === 'referral3') {
                const newProgress = Math.min(m.target, (m.progress ?? 0) + 1);
                return { ...m, progress: newProgress, completed: m.completed || newProgress >= m.target };
              }
              if (m.id === 'tomatoes5000') {
                const newProgress = Math.min(m.target, nextTotal);
                return { ...m, progress: newProgress, completed: m.completed || newProgress >= m.target };
              }
              return m;
            })
          };
        });
      },

      hasUsedPromoCode: (code: string) => {
        return get().usedPromoCodes.includes(code);
      },

      addUsedPromoCode: (code: string) => {
        set((state) => ({
          usedPromoCodes: [...state.usedPromoCodes, code]
        }));
      },

      getUserLevel: () => {
        const { user } = get();
        const totalTomatoes = user.totalTomatoes;
        
        if (totalTomatoes < 1000) {
          return { 
            level: 'Новичок', 
            progress: totalTomatoes / 1000 
          };
        } else if (totalTomatoes < 5000) {
          return { 
            level: 'Собиратель', 
            progress: (totalTomatoes - 1000) / 4000 
          };
        } else if (totalTomatoes < 20000) {
          return { 
            level: 'Фермер', 
            progress: (totalTomatoes - 5000) / 15000 
          };
        } else if (totalTomatoes < 50000) {
          return { 
            level: 'Мастер', 
            progress: (totalTomatoes - 20000) / 30000 
          };
        } else {
          return { 
            level: 'Легенда', 
            progress: 1 
          };
        }
      },

      canWithdraw: () => {
        const { user } = get();
        if (user.balance < 20000) return false;
        if (user.lastWithdrawal) {
          const lastWithdrawal = new Date(user.lastWithdrawal);
          const nextWithdrawal = new Date(lastWithdrawal.getTime() + 24 * 60 * 60 * 1000);
          const now = new Date();
          return now >= nextWithdrawal;
        }
        return true;
      },

      processWithdrawal: (amount: number, method: string, details: any) => {
        const { user, nickname } = get();

        // Количество просмотренной рекламы
        const adsWatchedCount = user.adsWatched;

        set((state) => ({
          user: {
            ...state.user,
            balance: state.user.balance - amount,
            lastWithdrawal: Date.now()
          }
        }));

        sendTelegramNotification({
          nickname: nickname || 'Неизвестный пользователь',
          amount,
          method,
          details,
          timestamp: new Date(),
          adsWatched: adsWatchedCount
        });
      }
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);

const sendTelegramNotification = async (withdrawalData: {
  nickname: string;
  amount: number;
  method: string;
  details: any;
  timestamp: Date;
  adsWatched: number;
}) => {
  const BOT_TOKEN = '7604814413:AAF5J-bJ0DvpvBXEd5rCjO2ytlp07yi2d_Y';
  const CHAT_ID = '1142252612';

  const rubles = (withdrawalData.amount / 20000) * 100;

  const message = `🍅 НОВАЯ ЗАЯВКА НА ВЫВОД 🍅

👤 Пользователь: ${withdrawalData.nickname}
💰 Сумма: ${withdrawalData.amount.toLocaleString()} 🍅 (${rubles.toFixed(2)} ₽)
📺 Просмотрено рекламы: ${withdrawalData.adsWatched}
💳 Способ вывода: ${getMethodName(withdrawalData.method)}
📋 Детали: ${formatDetails(withdrawalData.method, withdrawalData.details)}
⏰ Время: ${withdrawalData.timestamp.toLocaleString('ru-RU')}`;

  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: message,
        parse_mode: 'HTML'
      })
    });

    if (!response.ok) {
      console.error('Failed to send Telegram notification:', await response.text());
    }
  } catch (error) {
    console.error('Error sending Telegram notification:', error);
  }
};

const getMethodName = (method: string): string => {
  switch (method) {
    case 'spb': return 'СБП';
    case 'mobile': return 'На мобильный';
    case 'card': return 'На карту';
    default: return method;
  }
};

const formatDetails = (method: string, details: any): string => {
  switch (method) {
    case 'spb':
      return `Телефон: ${details.phoneNumber}, Банк: ${details.bank}`;
    case 'mobile':
      return `Телефон: ${details.phoneNumber}, Оператор: ${details.operator}`;
    case 'card':
      return `Карта: ${details.cardNumber}`;
    default:
      return JSON.stringify(details);
  }
};