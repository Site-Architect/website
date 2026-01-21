/**
 * AI Credits Billing Utilities
 * 
 * Claude Sonnet 4.5 pricing:
 * - Input: $3.00 per million tokens
 * - Output: $15.00 per million tokens
 * 
 * 1 credit = 1 cent = $0.01
 */

/**
 * Minimum credits required to start a generation request.
 * This is a threshold check since we can't know exact cost beforehand.
 */
export const MINIMUM_CREDITS_REQUIRED = 5;

/**
 * Calculate the credit cost based on token usage.
 * 
 * Formula: cost_credits = ceil((inputTokens * 3 + outputTokens * 15) / 10000)
 * 
 * This converts:
 * - Input tokens: $3.00/1M = 0.0003 cents per token
 * - Output tokens: $15.00/1M = 0.0015 cents per token
 * 
 * @param inputTokens - Number of input tokens used
 * @param outputTokens - Number of output tokens used
 * @returns Cost in credits (cents), minimum 1 credit
 */
export function calculateCreditCost(inputTokens: number, outputTokens: number): number {
  // (inputTokens * 3 + outputTokens * 15) / 10000 gives us cents
  const costInCents = (inputTokens * 3 + outputTokens * 15) / 10000;
  
  // Always round up and ensure minimum of 1 credit
  return Math.max(1, Math.ceil(costInCents));
}

/**
 * Check if a project has sufficient credits for a generation request.
 * 
 * @param currentCredits - Current credit balance
 * @returns Whether the project can make a request
 */
export function hasEnoughCredits(currentCredits: number): boolean {
  return currentCredits >= MINIMUM_CREDITS_REQUIRED;
}

/**
 * Format credits for display with proper Dutch formatting.
 * 
 * @param credits - Number of credits
 * @returns Formatted string
 */
export function formatCredits(credits: number): string {
  return `${credits} credit${credits !== 1 ? 's' : ''}`;
}
