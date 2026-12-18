// import { applyManualRanges } from './manual-range.mjs' - notes.range (a range set by hand, by eye on the frames) put into
//   05-ranges.json's items as their best, for every tool that reads a range: workout.mjs (the clip is cut from it) and self-check.mjs.
//   A hand range ALWAYS wins (Asaf, 18 Dec, from session 1's report): before, workout.mjs applied it only where the tool had found
//   nothing, so a bad range the tool did choose was cut anyway; and self-check.mjs did not read it at all, so a move with a hand
//   range was reported 'אין בסרטון חזרה שלמה ורציפה'. The tool's own choice is kept beside it as auto_best.
export function manualBest(mr) {
  return { start: mr.start, end: mr.end, len: +(mr.end - mr.start).toFixed(3), moving: mr.moving || ['hip', 'knee'], posture: mr.posture || 'standing',
    facing: mr.facing || 'front', pass: true, manual: true };
}
export function applyManualRanges(ranges, notes) {
  const done = [];
  for (const [k, mr] of Object.entries((notes && notes.range) || {})) {
    let r = ranges.items.find((x) => x.n === +k);
    if (!r) { r = { n: +k }; ranges.items.push(r); }
    if (r.best && r.best.manual && r.best.start === mr.start && r.best.end === mr.end) continue;   // applied already
    if (r.best && !r.best.manual) r.auto_best = r.best;
    delete r.error;
    Object.assign(r, { window: mr.window || [mr.start, mr.end], manual: mr.src || true, best: manualBest(mr) });
    done.push(+k);
  }
  return done;
}
