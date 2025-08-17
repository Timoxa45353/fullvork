export const VALID_PROMO_CODES = {
  'SPACE2024': 50,
  'COSMOS': 30,
  'GALAXY': 20,
  'TOMATO': 10,
  'NEWTOMATO': 50,
  'WELCOME': 25,
  'BONUS2024': 40,
  'M46DKN06A7OHER7': 100,
  'M46DKN06A7OHER': 100,
} as const;

export type PromoCodeKey = keyof typeof VALID_PROMO_CODES;

export const isValidPromoCode = (code: string): code is PromoCodeKey => {
  return code.toUpperCase() in VALID_PROMO_CODES;
};

export const getPromoCodeReward = (code: string): number => {
  const normalizedCode = code.toUpperCase() as PromoCodeKey;
  return VALID_PROMO_CODES[normalizedCode] || 0;
};