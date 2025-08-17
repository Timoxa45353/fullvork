import { z } from "zod";
import { publicProcedure } from "@/backend/trpc/create-context";
import { VALID_PROMO_CODES, isValidPromoCode, getPromoCodeReward } from "@/constants/promoCodes";

export default publicProcedure
  .input(z.object({ 
    userId: z.string(),
    promoCode: z.string()
  }))
  .mutation(({ input }) => {
    const normalizedCode = input.promoCode.trim().toUpperCase();
    
    // Check if promo code exists
    if (!isValidPromoCode(normalizedCode)) {
      return {
        success: false,
        error: 'Invalid promo code',
        reward: 0
      };
    }
    
    // In a real app, check if user already used this code
    // For now, we'll assume it's valid
    
    const reward = getPromoCodeReward(normalizedCode);
    
    return {
      success: true,
      reward,
      message: `Promo code activated successfully. Rewarded ${reward} tomatoes.`,
      timestamp: new Date(),
    };
  });