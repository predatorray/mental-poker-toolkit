import { randBetween } from 'bigint-crypto-utils';

export function generateRandomInt(max?: number) {
  return Math.floor(Math.random() * (max ?? Number.MAX_SAFE_INTEGER));
}

/**
 * Returns a cryptographically secure, uniformly distributed random integer in `[0, max)`.
 * @param max - exclusive upper bound (a positive safe integer)
 */
export function secureRandomIndex(max: number): number {
  if (!Number.isSafeInteger(max) || max <= 0) {
    throw new RangeError(`max must be a positive safe integer, got ${max}`);
  }
  if (max === 1) {
    return 0;
  }
  return Number(randBetween(BigInt(max - 1), BigInt(0)));
}

/**
 * Creates a deterministic pseudo-random generator (mulberry32) returning integers in `[0, max)`.
 * Only for reproducible shuffles (e.g. tests); it is NOT cryptographically secure.
 */
export function seededRandomIndex(seed: number): (max: number) => number {
  let state = seed >>> 0;
  return (max: number) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return Math.floor(r * max);
  };
}

export function reverseObject(obj: any) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k]));
}
