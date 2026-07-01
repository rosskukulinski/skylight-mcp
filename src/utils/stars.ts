/**
 * Helpers for "stars" — Skylight's kid-facing name for reward points.
 *
 * The same integer value is used for a chore's `reward_points` attribute and
 * for a profile's reward-point balance. These helpers keep the bounds and the
 * grant/deduct sign convention in one place so the tools validate consistently.
 */

/** Maximum star amount accepted by the star tools (sanity bound, not an API limit). */
export const MAX_STARS = 1000;

/**
 * Convert a positive star amount plus a direction into the signed delta the
 * reward_points API expects: a positive `points` value adds to the balance and
 * a negative value subtracts from it.
 */
export function starsDelta(amount: number, direction: "grant" | "deduct"): number {
  return direction === "deduct" ? -amount : amount;
}
