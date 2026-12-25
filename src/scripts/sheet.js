// The sheet you draw on
import * as Kufic from '../lib/kufic.js';
import { S } from '../lib/settings.js';
import { E, commit, fit } from '../lib/piece.js';
import { $ } from './dom.js';
import { render } from './render.js';

const sheet = $('sheet'), art = $('art');
let pen = null;
export const drawing = () => !!pen;

export function paint() {
  fit(art.clientWidth / art.clientHeight, S.weight / 100);
  sheet.innerHTML = Kufic.paint(E.cells, { weight: S.weight / 100, ink: 'currentColor', pad: 0, box: E.view, grid: true, ghost: pen?.ghost });
}
// Pointer position as the exact cell under it, plus the nearest stroke position
function spot(e) {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(sheet.firstChild.getScreenCTM().inverse()), w = S.weight / 100;
  const f = (v, o) => { const u = v / 20, i = Math.floor(u); return [o + 2 * i + (u - i < w ? 0 : 1), o + 2 * Math.round(u - w / 2)]; };
  const [x, nx] = f(p.x, E.view[0]), [y, ny] = f(p.y, E.view[1]);
  return { cell: [x, y], node: [nx, ny] };
}
const line = ([x, y], [X, Y], hit) => { hit(x, y); while (x !== X) hit(x += Math.sign(X - x), y); while (y !== Y) hit(x, y += Math.sign(Y - y)); };
const inside = (x, y) => x >= E.view[0] && x <= E.view[2] && y >= E.view[1] && y <= E.view[3];
const ink = (x, y) => inside(x, y) && E.cells.set(x + ',' + y, '#'), rub = (x, y) => E.cells.delete(x + ',' + y);

sheet.onpointerdown = e => {
  if (pen || e.button === 1) return;
  e.preventDefault();
  const s = spot(e), use = e.button === 2 ? 'erase' : S.tool;
  sheet.setPointerCapture(e.pointerId);
  pen = { id: e.pointerId, tool: use, from: s.node, last: s, before: E.cells };
  E.cells = new Map(E.cells);
  if (use === 'move') pen.keys = Kufic.pick(E.cells, E.cells.has(s.cell.join()) ? s.cell.join() : s.node.join(), e.shiftKey);
  if (use === 'draw') ink(...s.cell);
  else if (use === 'erase') rub(...s.cell);
  else if (use === 'hamza' && inside(...s.node)) E.cells.set(s.node.join(), 'h');
  paint();
};
sheet.onpointermove = e => {
  if (pen?.id !== e.pointerId || pen.tool === 'hamza') return;
  const s = spot(e), by = [0, 1].map(a => (s.node[a] - pen.from[a]) / 2);
  if (pen.tool === 'move') {
    const m = Kufic.move(pen.before, pen.keys, by[0], by[1], E.view);
    if (m.ok) E.cells = m.cells; // otherwise stay at the last spot that fits
    pen.ghost = m.ok ? null : m.moved;
  } else if (pen.tool === 'drag') {
    const a = Math.abs(by[1]) > Math.abs(by[0]) ? 1 : 0, [x, y] = pen.from, dot = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => !pen.before.has(`${x + i},${y + j}`));
    E.cells = Kufic.drag(pen.before, pen.from, a, by[a], E.view);
    if (dot && by[a] && by[1 - a]) { // loose dots move both ways, if the first leg was free
      const mid = a ? [x, y + 2 * by[a]] : [x + 2 * by[a], y];
      if (E.cells.has(mid.join()) && !pen.before.has(mid.join())) E.cells = Kufic.drag(E.cells, mid, 1 - a, by[1 - a], E.view);
    }
  } else if (pen.tool === 'erase') line(pen.last.cell, s.cell, rub);
  else if (s.node.join() !== pen.last.node.join()) line(pen.last.node, s.node, ink);
  pen.last = s;
  paint();
};
sheet.onpointerup = sheet.onpointercancel = e => {
  if (pen?.id !== e.pointerId) return;
  const { before } = pen;
  pen = null;
  commit(before);
  render();
};
export function cancel() {
  if (!pen) return;
  E.cells = pen.before;
  pen = null;
  paint();
}
sheet.oncontextmenu = e => e.preventDefault();
