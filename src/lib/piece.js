// The piece you are making, its undo history, and the part of the sheet you can see. No page code.
import * as Kufic from './kufic.js';

export const E = { cells: new Map(), edited: false, undo: [], redo: [], box: null, view: null, ratio: 0 };

export const snap = () => { const { cells, edited, box, view, ratio } = E; return { cells, edited, box, view, ratio }; };

// Another layout goes on the undo list only if there is drawing to lose
export function start(cells) {
  if (E.edited) E.undo.push(snap());
  Object.assign(E, { cells, edited: false, redo: [], box: null, view: null });
  room();
}

// Finish a stroke that began at `before`
export function commit(before) {
  const now = Kufic.adopt(E.cells);
  if (before.size === now.size && [...now].every(([k, v]) => before.get(k) === v)) { E.cells = before; return; }
  E.undo.push({ ...snap(), cells: before });
  Object.assign(E, { cells: now, edited: true, redo: [] });
  room();
}

export function clear() {
  E.undo.push(snap());
  Object.assign(E, { cells: new Map(), edited: true, redo: [] });
}

function swap(from, to) {
  if (!from.length) return;
  to.push(snap());
  Object.assign(E, { box: null, view: null }, from.pop());
  room();
}
export const undo = () => swap(E.undo, E.redo), redo = () => swap(E.redo, E.undo);

// Two free strokes stay around the piece; the sheet only changes when the drawing comes near its edge
export function room() {
  const b = Kufic.bounds(E.cells) || [0, 0, 16, 12], ev = v => Math.floor(v / 2) * 2, n = [ev(b[0]) - 4, ev(b[1]) - 4, ev(b[2] + 1) + 4, ev(b[3] + 1) + 4], v = E.view, o = E.box || n;
  if (v && n[0] >= v[0] && n[1] >= v[1] && n[2] <= v[2] && n[3] <= v[3]) return;
  E.box = [Math.min(o[0], n[0]), Math.min(o[1], n[1]), Math.max(o[2], n[2]), Math.max(o[3], n[3])]; E.view = null;
}

// Add free squares until the sheet has the shape of its space (r = width / height, weight 0 to 1);
// try a few sizes and keep the one with the least left over
export function fit(r, weight) {
  if (E.view && E.ratio === r) return;
  const b = E.box, c = (b[2] - b[0]) / 2 + 1, n = (b[3] - b[1]) / 2 + 1, gap = 1 - weight;
  let best = [9, c, n];
  for (let h = Math.max(n, Math.ceil(c / r)), stop = h + 4; h < stop; h++) {
    const x = (h - gap) * r + gap, w = Math.floor(x + .02), lost = (x - w) / x;
    if (w >= c && lost < best[0] - .004) best = [lost, w, h];
  }
  const dx = Math.floor((best[1] - c) / 2), dy = Math.floor((best[2] - n) / 2);
  E.ratio = r; E.view = [b[0] - 2 * dx, b[1] - 2 * dy, b[2] + 2 * (best[1] - c - dx), b[3] + 2 * (best[2] - n - dy)];
}
