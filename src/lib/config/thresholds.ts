/**
 * Budget Thresholds Configuration
 *
 * Requests with estimated_price BELOW these thresholds will be auto-approved.
 * Requests AT or ABOVE these thresholds require manual approval.
 */

export const APPROVAL_THRESHOLDS: Record<string, number> = {
  IDR: 5_000_000, // ~$310 USD
  USD: 350,
  SGD: 500,
  EUR: 320,
  // Add more currencies as needed
};

/**
 * Get the approval threshold for a given currency.
 * Falls back to USD if currency is not defined.
 */
export function getApprovalThreshold(currency: string): number {
  return APPROVAL_THRESHOLDS[currency.toUpperCase()] ?? APPROVAL_THRESHOLDS.USD;
}

/**
 * Determine if a request requires manual approval based on estimated price.
 */
export function requiresApproval(
  estimatedPrice: number,
  currency: string
): boolean {
  const threshold = getApprovalThreshold(currency);
  return estimatedPrice >= threshold;
}

/**
 * Default approver role for auto-assigned approvals.
 * In production, this might be fetched from a database or configuration service.
 */
export const DEFAULT_APPROVER_ROLE = "approver";
