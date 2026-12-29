import { chordDegreesInRange, degreePc, nearestDegree, pitchClass } from './theory.js';
import { pick } from './rng.js';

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

export function stepDegree(prev, min, max, rng) {
  const extras = rng() < 0.12 ? pick(rng, [-2, 2]) : 0;
  let next = prev + pick(rng, [-2, -1, -1, 1, 1, 2]) + extras;
  next = Math.max(min, Math.min(max, next));
  if (next === prev) next = prev + (prev < max ? 1 : -1);
  return next;
}

export function rootDegree(ctx, chord, prev, min, max) {
  const { roots } = chordCandidates(ctx, chord, min, max);
  return nearestDegree(roots, prev);
}
