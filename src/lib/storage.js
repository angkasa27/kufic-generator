// Turns the piece into text and back, for autosave and for copies saved as a file. No page code.
import * as Kufic from './kufic.js';
import { TOOLS } from './data.js';
import { defaults, S } from './settings.js';
import { E } from './piece.js';
import { read } from './layouts.js';

const pack = e => ({ cells: [...e.cells], edited: e.edited });
export const dump = () => JSON.stringify({ S, E: { ...pack(E), undo: E.undo.slice(-50).map(pack), redo: E.redo.slice(-50).map(pack) } });

// A file can hold anything, so only take what has the right form
const num = (v, min, max, or) => Number.isFinite(+v) ? Math.min(max, Math.max(min, Math.round(+v))) : or;
const str = (v, or) => typeof v === 'string' ? v : or;
const colour = (v, or) => /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : or;
const look = l => ({ ...(l?.tall && { tall: num(l.tall, 0, 5, 0) }), ...(l?.long && { long: true }), ...(l?.wheel && { wheel: true }), ...(l?.stair && { stair: l.stair < 0 ? -1 : 1 }) });
const cells = list => new Map(list.filter(([k, v]) => /^-?\d{1,4},-?\d{1,4}$/.test(k) && /^[#hm][\w.-]*$/.test(v)));
const unpack = e => ({ cells: cells(e.cells), edited: !!e.edited });

function settings(s) {
  const d = defaults();
  return {
    view: s.view === 'draw' ? 'draw' : 'choose', tool: TOOLS.some(t => t.id === s.tool) ? s.tool : d.tool,
    latin: str(s.latin, d.latin), ar: str(s.ar, d.ar), from: str(s.from, d.from), arabic: !!s.arabic,
    lang: ['id', 'en'].includes(s.lang) ? s.lang : d.lang, picks: { ...s.picks },
    lines: num(s.lines, 0, 6, d.lines), extra: num(s.extra, 0, 16, d.extra), weight: num(s.weight, 40, 85, d.weight), fill: s.fill !== false, look: look(s.look),
    paper: colour(s.paper, d.paper), ink: colour(s.ink, d.ink),
  };
}

// The first version of the app kept its piece in another form
function first(o) {
  const [ar, lines, extra, weight, ink, paper, latin = '', lang] = o.f;
  const s = settings({ lines, extra, weight, ink, paper, latin, lang, fill: o.fill, picks: o.chosen, view: o.E?.open ? 'draw' : 'choose' });
  const { text } = read(s);
  if (text !== ar) Object.assign(s, { arabic: true, ar: str(ar, ''), from: text });
  if (o.E) return { S: s, E: { cells: cells(o.E.cells), edited: o.E.undo.length > 0, undo: o.E.undo.map((c, i) => ({ cells: cells(c), edited: i > 0 })), redo: o.E.redo.map(c => ({ cells: cells(c), edited: true })) } };
  const all = Kufic.generate(ar, s).layouts;
  return { S: s, E: { cells: all.length ? Kufic.toCells(all[Math.min(o.at, all.length - 1)]) : new Map(), edited: false, undo: [], redo: [] } };
}

// Saved text to { S, E }, or null if it is not a piece
export function parse(json) {
  try {
    const d = JSON.parse(json);
    return d.f ? first(d) : { S: settings(d.S), E: { ...unpack(d.E), undo: d.E.undo.map(unpack), redo: d.E.redo.map(unpack) } };
  } catch { return null; }
}
