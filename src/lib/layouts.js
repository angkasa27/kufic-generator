// From what you typed to Arabic text, and from that to a list of layouts that grows as you scroll. No page code.
import * as Kufic from './kufic.js';
import * as Latin from './latin.js';
import { S } from './settings.js';
import { E, start } from './piece.js';

// units: the Latin words with their spellings, text: the Arabic to draw, bad: characters without a shape
export const L = { units: [], text: '', bad: [], key: '', list: [], done: true };
let more;

const pickKey = (u, s) => s.lang + ' ' + u.latin;
export const spelling = (u, s = S) => u.options.includes(s.picks[pickKey(u, s)]) ? s.picks[pickKey(u, s)] : u.options[0];
export const picked = (u, arabic) => ({ ...S.picks, [pickKey(u, S)]: arabic });
export function read(s) {
  const units = s.arabic ? [] : Latin.convert(s.latin, s.lang);
  return { units, text: s.arabic ? s.ar : units.map(l => l.map(u => spelling(u, s)).join(' ')).join('\n').trim() };
}

// 0 when you typed the line breaks yourself
export function maxLines() {
  const rows = L.text.split('\n').filter(l => l.trim()).length;
  return rows > 1 ? 0 : Math.max(1, Math.min(6, L.text.split(/\s+/).filter(Boolean).length));
}

// Look for one more layout, for about `ms` at most. False when there are no more.
export function grow(ms = 12) {
  const late = performance.now() + ms;
  do {
    const n = more.next();
    if (n.done) L.done = true;
    else if (n.value) { L.list.push(n.value); break; }
  } while (!L.done && performance.now() < late);
  return !L.done;
}

// Start the list again if the text or settings changed. `keep` leaves the piece alone; so does hand drawing.
export function regenerate(keep) {
  Object.assign(L, read(S));
  const o = { lines: Math.min(S.lines, maxLines()), extra: S.extra, look: S.look, fill: S.fill }, key = JSON.stringify([L.text, o]);
  if (key === L.key) return;
  Object.assign(L, { key, list: [], done: false, bad: Kufic.generate(L.text, { tries: 1 }).bad });
  more = Kufic.variety(L.text, o);
  // Fill the first screen at once if that is quick; for long names the rest follows in the background
  const late = performance.now() + 50;
  while (grow() && L.list.length < 6 && performance.now() < late);
  if (!keep && !(E.edited && E.cells.size)) start(L.list[0]?.cells || new Map());
}

export const sig = c => [...c.keys()].sort().join(' ');
// Where the piece is in the list, or -1
export function place() { const mine = sig(E.cells); return E.cells.size ? L.list.findIndex(l => l.id === mine) : -1; }
