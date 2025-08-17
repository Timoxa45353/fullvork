import { WithdrawalMethod, Bank, MobileOperator } from '@/types';

export const WITHDRAWAL_METHODS: WithdrawalMethod[] = [
  {
    id: 'spb',
    name: 'СБП',
    icon: '🏦',
    commission: 0.05, // 5%
  },
  {
    id: 'mobile',
    name: 'На мобильный',
    icon: '📱',
    commission: 0.1, // 10%
  },
  {
    id: 'card',
    name: 'На карту',
    icon: '💳',
    commission: 0.1, // 10%
  },
];

export const BANKS: Bank[] = [
  { id: 'sber', name: 'Сбербанк' },
  { id: 'tinkoff', name: 'Тинькофф' },
  { id: 'alfa', name: 'Альфа-Банк' },
  { id: 'vtb', name: 'ВТБ' },
  { id: 'gazprom', name: 'Газпромбанк' },
  { id: 'raiffeisen', name: 'Райффайзенбанк' },
  { id: 'otkritie', name: 'Открытие' },
  { id: 'rosbank', name: 'Росбанк' },
];

export const MOBILE_OPERATORS: MobileOperator[] = [
  { id: 'mts', name: 'МТС' },
  { id: 'beeline', name: 'Билайн' },
  { id: 'megafon', name: 'Мегафон' },
  { id: 'tele2', name: 'Теле2' },
  { id: 'yota', name: 'Yota' },
];

export const EXCHANGE_RATE = {
  tomatoes: 20000,
  rubles: 100,
};