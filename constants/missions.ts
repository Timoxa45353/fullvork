import { Mission } from '@/types';

export const MISSIONS: Mission[] = [
  {
    id: 'ads100',
    title: 'Рекламный марафон',
    description: 'Просмотри 100 рекламных роликов',
    reward: 50,
    progress: 0,
    target: 100,
    completed: false,
    icon: '🚀',
  },
  {
    id: 'daily7',
    title: 'Недельная активность',
    description: 'Получи ежедневную награду 7 дней подряд',
    reward: 30,
    progress: 0,
    target: 7,
    completed: false,
    icon: '📅',
  },
  {
    id: 'referral3',
    title: 'Космический рекрутер',
    description: 'Пригласи 3 друзей в приложение',
    reward: 40,
    progress: 0,
    target: 3,
    completed: false,
    icon: '👥',
  },
  {
    id: 'tomatoes5000',
    title: 'Томатный магнат',
    description: 'Заработай в общей сложности 5000 томатов',
    reward: 100,
    progress: 0,
    target: 5000,
    completed: false,
    icon: '🍅',
  },
];