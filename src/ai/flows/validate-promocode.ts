'use server';

/**
 * @fileOverview This file defines the validatePromocode flow, which checks if a promocode is valid,
 * active, and not already used by the user.
 *
 * - validatePromocode - A function that handles the promocode validation process.
 * - ValidatePromocodeInput - The input type for the validatePromocode function.
 * - ValidatePromocodeOutput - The return type for the validatePromocode function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getFirestore, collection, query, where, getDocs, addDoc, serverTimestamp, doc, getDoc, runTransaction } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';

const ValidatePromocodeInputSchema = z.object({
  promocode: z.string().describe('The promocode entered by the user.'),
  telegramUserId: z.string().describe('The Telegram user ID.'),
});
export type ValidatePromocodeInput = z.infer<typeof ValidatePromocodeInputSchema>;

const ValidatePromocodeOutputSchema = z.object({
  success: z.boolean().describe('Whether the promocode validation was successful.'),
  message: z.string().describe('The message to return to the user.'),
  prize: z.string().optional().describe('The prize if the promocode is valid.'),
});
export type ValidatePromocodeOutput = z.infer<typeof ValidatePromocodeOutputSchema>;


export async function validatePromocode(input: ValidatePromocodeInput): Promise<ValidatePromocodeOutput> {
  return validatePromocodeFlow(input);
}


const validatePromocodeFlow = ai.defineFlow(
  {
    name: 'validatePromocodeFlow',
    inputSchema: ValidatePromocodeInputSchema,
    outputSchema: ValidatePromocodeOutputSchema,
  },
  async ({ promocode, telegramUserId }) => {
    const { firestore } = initializeFirebase();

    try {
      let promotion: any = null;
      let promotionId: string | null = null;

      const promotionsRef = collection(firestore, 'promotions');
      const q = query(promotionsRef, where('promotionCode', '==', promocode));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return { success: false, message: 'This promotion code does not exist. Please check the code and try again.' };
      }

      const promotionDoc = querySnapshot.docs[0];
      promotion = promotionDoc.data();
      promotionId = promotionDoc.id;

      if (!promotion.isActive) {
        return { success: false, message: 'This promotion is no longer active.' };
      }
      
      const now = new Date();
      if (now < new Date(promotion.startDate) || now > new Date(promotion.endDate)) {
        return { success: false, message: 'This promotion is not currently active.' };
      }
      
      const userPromotionsRef = collection(firestore, 'user_promotions');
      const userPromoQuery = query(userPromotionsRef, where('telegramUserId', '==', telegramUserId), where('promotionId', '==', promotionId));
      const userPromoSnapshot = await getDocs(userPromoQuery);

      if (!userPromoSnapshot.empty) {
        return { success: false, message: 'You have already used this promotion code.' };
      }

      // Mark the promotion as used for this user
      await addDoc(userPromotionsRef, {
        telegramUserId,
        promotionId,
        entryDate: new Date().toISOString(),
        hasWon: true, // Assuming every valid entry is a win for now
        winConfirmationDate: new Date().toISOString(),
      });
      
      return { success: true, message: `Congratulations! You've successfully redeemed the code.`, prize: promotion.prizeDescription };

    } catch (error) {
      console.error('Error validating promocode:', error);
      return { success: false, message: 'An unexpected error occurred. Please try again later.' };
    }
  }
);
