import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validatePasscode,
  markGameCompleted,
  getCompletionCount,
  isArcadeUnlocked,
  evaluateHamsterTap,
  findClawGrabTarget,
  evaluateBlinkTap,
  applyPinataHit,
  computeScrollFormation,
  type ClawPrize,
} from './stageLogic';
import type { GameId } from '../data/games';

test('validatePasscode accepts exact passcode and trims outer whitespace', () => {
  assert.equal(validatePasscode('itsmearyan', 'itsmearyan'), true);
  assert.equal(validatePasscode('  itsmearyan  ', 'itsmearyan'), true);
  assert.equal(validatePasscode('wrong', 'itsmearyan'), false);
  assert.equal(validatePasscode('', 'itsmearyan'), false);
});

test('arcade completion unlocks only when all 4 distinct games are completed', () => {
  let completed = new Set<GameId>();
  assert.equal(getCompletionCount(completed), 0);
  assert.equal(isArcadeUnlocked(completed), false);

  completed = markGameCompleted(completed, 'whack');
  completed = markGameCompleted(completed, 'whack'); // duplicate replay
  assert.equal(getCompletionCount(completed), 1);
  assert.equal(isArcadeUnlocked(completed), false);

  completed = markGameCompleted(completed, 'quiz');
  completed = markGameCompleted(completed, 'memory');
  assert.equal(getCompletionCount(completed), 3);
  assert.equal(isArcadeUnlocked(completed), true);
  assert.equal(getCompletionCount(completed), 3);
  assert.equal(isArcadeUnlocked(completed), true);
});

test('evaluateHamsterTap awards points once per active appearance', () => {
  assert.deepEqual(evaluateHamsterTap({ active: true, hit: false }), {
    scored: true,
    pointsDelta: 10,
  });
  assert.deepEqual(evaluateHamsterTap({ active: true, hit: true }), {
    scored: false,
    pointsDelta: 0,
  });
  assert.deepEqual(evaluateHamsterTap({ active: false, hit: false }), {
    scored: false,
    pointsDelta: 0,
  });
});

test('findClawGrabTarget selects closest aligned uncollected plushie within tolerance', () => {
  const prizes: ClawPrize[] = [
    { id: 'p1', name: 'Bear', xPercent: 20, collected: false },
    { id: 'p2', name: 'Bunny', xPercent: 50, collected: true },
    { id: 'p3', name: 'Star', xPercent: 80, collected: false },
  ];

  assert.equal(findClawGrabTarget(24, prizes)?.id, 'p1');
  assert.equal(findClawGrabTarget(50, prizes), null); // already collected
  assert.equal(findClawGrabTarget(65, prizes), null); // too far from any
  assert.equal(findClawGrabTarget(75, prizes)?.id, 'p3');
});

test('evaluateBlinkTap handles waiting false-start, ready timing, and ignores invalid phases', () => {
  assert.deepEqual(evaluateBlinkTap('waiting', null, 1000), { outcome: 'false-start' });
  assert.deepEqual(evaluateBlinkTap('ready', 1000, 1248), {
    outcome: 'scored',
    reactionMs: 248,
  });
  assert.deepEqual(evaluateBlinkTap('round-result', 1000, 1500), { outcome: 'ignored' });
});

test('applyPinataHit increments progress and breaks cleanly at target', () => {
  assert.deepEqual(applyPinataHit(0, 20), {
    nextHits: 1,
    broken: false,
    progressRatio: 0.05,
  });
  assert.deepEqual(applyPinataHit(19, 20), {
    nextHits: 20,
    broken: true,
    progressRatio: 1,
  });
  assert.deepEqual(applyPinataHit(20, 20), {
    nextHits: 20,
    broken: true,
    progressRatio: 1,
  });
});

test('computeScrollFormation maps viewport position smoothly between 0 and 1', () => {
  assert.equal(computeScrollFormation(900, 900), 0);
  assert.equal(computeScrollFormation(400, 900), 1);
  const mid = computeScrollFormation(660, 900);
  assert.ok(mid > 0 && mid < 1);
});
