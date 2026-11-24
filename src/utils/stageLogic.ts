import type { GameId } from '../data/games';

export const ALL_GAME_IDS: GameId[] = ['whack', 'quiz', 'memory'];

/**
 * Validates the playful entrance passcode.
 * Trims surrounding whitespace; requires exact case-sensitive match by default.
 */
export function validatePasscode(input: string, expected: string): boolean {
  return input.trim() === expected;
}

/**
 * Marks a mini-game as completed in the current visit set without mutating input.
 */
export function markGameCompleted(completed: Set<GameId>, gameId: GameId): Set<GameId> {
  const next = new Set(completed);
  next.add(gameId);
  return next;
}

export function getCompletionCount(completed: Set<GameId>): number {
  let count = 0;
  for (const id of ALL_GAME_IDS) {
    if (completed.has(id)) count += 1;
  }
  return count;
}

export function isArcadeUnlocked(completed: Set<GameId>): boolean {
  return getCompletionCount(completed) === ALL_GAME_IDS.length;
}

/**
 * Whack the Hamster: checks whether a burrow click scores.
 * Prevents double-scoring on the same appearance.
 */
export function evaluateHamsterTap(holeState: {
  active: boolean;
  hit: boolean;
}): { scored: boolean; pointsDelta: number } {
  if (holeState.active && !holeState.hit) {
    return { scored: true, pointsDelta: 10 };
  }
  return { scored: false, pointsDelta: 0 };
}

/**
 * Claw Machine: determines whether the claw position X (0..100%) aligns
 * within the capture tolerance of any uncollected plushie.
 */
export interface ClawPrize {
  id: string;
  name: string;
  xPercent: number;
  collected: boolean;
}

export function findClawGrabTarget(
  clawXPercent: number,
  prizes: ClawPrize[],
  tolerancePercent = 9.5
): ClawPrize | null {
  let closest: ClawPrize | null = null;
  let closestDist = Infinity;

  for (const prize of prizes) {
    if (prize.collected) continue;
    const dist = Math.abs(prize.xPercent - clawXPercent);
    if (dist <= tolerancePercent && dist < closestDist) {
      closest = prize;
      closestDist = dist;
    }
  }
  return closest;
}

/**
 * Don't Blink: evaluates a reaction tap given current phase and timestamps.
 */
export type BlinkPhase = 'idle' | 'waiting' | 'ready' | 'false-start' | 'round-result' | 'complete';

export function evaluateBlinkTap(
  phase: BlinkPhase,
  signalTimestampMs: number | null,
  tapTimestampMs: number
):
  | { outcome: 'false-start' }
  | { outcome: 'scored'; reactionMs: number }
  | { outcome: 'ignored' } {
  if (phase === 'waiting') {
    return { outcome: 'false-start' };
  }
  if (phase === 'ready' && signalTimestampMs !== null) {
    const raw = Math.round(tapTimestampMs - signalTimestampMs);
    return { outcome: 'scored', reactionMs: Math.max(1, raw) };
  }
  return { outcome: 'ignored' };
}

/**
 * Piñata Blast: advances hit state cleanly up to threshold.
 */
export function applyPinataHit(
  currentHits: number,
  targetHits: number
): { nextHits: number; broken: boolean; progressRatio: number } {
  if (currentHits >= targetHits) {
    return { nextHits: targetHits, broken: true, progressRatio: 1 };
  }
  const nextHits = Math.min(targetHits, currentHits + 1);
  return {
    nextHits,
    broken: nextHits >= targetHits,
    progressRatio: nextHits / targetHits,
  };
}

/**
 * Scroll-driven formation math:
 * Given an element's top position relative to viewport height,
 * returns a deterministic normalized progress in [0, 1].
 * - Below entry threshold (top >= viewportHeight * 0.95): 0 (deformed / unassembled)
 * - Above settled threshold (top <= viewportHeight * 0.58): 1 (fully formed)
 * Smoothly reverses when scrolling back up!
 */
export function computeScrollFormation(
  elementTop: number,
  viewportHeight: number
): number {
  if (viewportHeight <= 0) return 1;
  const startY = viewportHeight * 0.95;
  const endY = viewportHeight * 0.52;
  if (elementTop >= startY) return 0;
  if (elementTop <= endY) return 1;
  const t = (startY - elementTop) / (startY - endY);
  // Smoothstep easing for calm, predictable motion
  return t * t * (3 - 2 * t);
}
