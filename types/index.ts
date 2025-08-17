export interface User {
  id: string;
  balance: number;
  adsWatched: number;
  adsWatchedToday: number;
  lastAdWatched: number | null;
  lastDailyReward: number | null;
  totalTomatoes: number;
  referrals: number;
  level1Earnings: number;
  level2Earnings: number;
  completedMissions: string[];
  lastWithdrawal: number | null;
  referralCode: string;
}

export interface WithdrawalMethod {
  id: string;
  name: string;
  icon: string;
  commission: number;
}

export interface Bank {
  id: string;
  name: string;
}

export interface MobileOperator {
  id: string;
  name: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  reward: number;
  progress: number;
  target: number;
  completed: boolean;
  icon: string;
}