import { chordDegreesInRange, degreePc, nearestDegree, pitchClass } from './theory.js';
import { pick, chance } from './rng.js';

export function chordCandidates(ctx, chord, min, max) {
  const cands = chordDegreesInRange(ctx.rootPc, ctx.intervals, chord.pcs, min, max);
  const rootClass = pitchClass(chord.root);
  const roots = cands.filter((d) => degreePc(ctx.rootPc, ctx.intervals, d) === rootClass);
  return { cands, roots: roots.length ? roots : cands };
}

export function snapDegree(ctx, chord, prev, min, max, rng, driftProbability = 0.3) {
  const { cands } = chordCandidates(ctx, chord, min, max);
  const drift = rng() < driftProbability ? (rng() < 0.5 ? -1 : 1) : 0;
  return nearestDegree(cands, prev + drift);
}

export function stepDegree(prev, min, max, rng, options = {}) {
  const { leap = 0.12, bias = 0 } = options;
  const moves = [-2, -1, -1, 1, 1, 2];
  if (chance(rng, leap)) moves.push(-4, -3, 3, 4);
  let move = pick(rng, moves);
  if (bias && chance(rng, Math.abs(bias))) move = bias > 0 ? Math.abs(move) : -Math.abs(move);
  let next = Math.max(min, Math.min(max, prev + move));
  if (next === prev) next = prev + (prev < max ? 1 : -1);
  return next;
}

export function rootDegree(ctx, chord, prev, min, max) {
  const { roots } = chordCandidates(ctx, chord, min, max);
  return nearestDegree(roots, prev);
}
