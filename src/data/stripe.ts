/**
 * Stripe Payment Link URLs
 *
 * Paste your real Stripe Payment Link URLs below after creating them
 * in the Stripe Dashboard. While empty, buttons fall back to the contact form.
 *
 * Each link should have:
 *  - Adjustable quantity (1–99)
 *  - Custom dropdown: "This is for my..." → Student, Individual, Marriage, Family, Organization
 */

export const stripeLinks = {
  missionPortrait: {
    // The Builder's own checkout: it creates the portrait link and emails it.
    selfGuided: "https://missionportrait.wildfireleadership.com/buy?from=site",
    facilitated: "https://buy.stripe.com/dRm3cubl159l3Ay52s2880c",
  },
  // Digital workbook and facilitator videos, $39 a couple, buyer picks how many (made 2026-12-01).
  investGroupDigital: "https://buy.stripe.com/dRm8wO4WDatF1sqamM2880p",
  sevenIgniters: {
    selfGuided: "https://buy.stripe.com/9B6aEWfBh8lxefc0Mc2880d",
    facilitated: "https://buy.stripe.com/00w6oG1Kr45h2wu2Uk2880e",
  },
} as const;

/** Returns the Stripe URL if configured, otherwise a contact-form fallback. */
export function checkoutUrl(stripeUrl: string, fallbackInterest: string, fallbackType: string): string {
  return stripeUrl || `/contact?interest=${fallbackInterest}&type=${fallbackType}`;
}

/** Whether a Stripe URL is actually configured (non-empty). */
export function isStripeConfigured(url: string): boolean {
  return url.length > 0;
}
