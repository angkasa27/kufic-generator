// Square Kufic engine.
// Every letter is strokes on an integer lattice. x grows LEFTWARD (reading direction),
// y grows up, y=0 is the baseline. Two letters never share a node, so gaps are always even.
// p: strokes, d: dots, h: small hamzas, m: madda, k: column that can stretch,
// c: 1 keeps dots centred when stretched, 0 keeps them in place, sw: how eagerly it stretches, t: x of a stem that may grow up, tail: end that may grow left
const G = {};
const def = (ch, forms) => { G[ch] = forms; };
const pts = s => s.split(' ').map(q => q.split(',').map(Number));
const g = (p, o = {}) => ({ p: p.split('|').map(pts), d: o.d ? pts(o.d) : [], h: o.h ? pts(o.h) : [], m: o.m ? pts(o.m) : [], k: o.k, c: o.c, sw: o.sw ?? 2, t: o.t, tail: o.tail });
const same = (a, b) => ({ i: a, m: a, f: b, s: b }); // i initial, m medial, f final, s isolated

def('ا', same(null, g('0,0 0,3', { t: 0 })));
def('أ', same(null, g('0,0 0,2', { h: '0,3' })));
def('إ', same(null, g('0,0 0,3', { h: '0,-1', t: 0 })));
def('آ', same(null, g('0,0 0,2', { m: '0,3' })));
def('ء', same(null, g('0,1 1,1 1,0 0,0|1,0 2,0', { k: 1 })));

const tooth = o => g('0,0 0,1', o), wide = o => g('0,1 0,0 1,0', { k: 0, c: 0, ...o });
const boat = o => g('0,1 0,0 2,0 2,1', { k: 1, c: 1, ...o }), boat4 = o => g('0,1 0,0 3,0 3,1', { k: 1, c: 1, ...o });
def('ب', same(tooth({ d: '0,-1' }), boat({ d: '1,-1' })));
def('ت', same(wide({ d: '0,2 1,2' }), boat4({ d: '1,2 2,2' })));
def('ث', same(wide({ d: '0,2 1,2 0,3' }), boat4({ d: '1,2 2,2 1,3' })));
def('ن', same(tooth({ d: '0,2' }), g('0,1 0,-1 2,-1 2,1', { d: '1,1', k: 1, c: 1 })));

const yaS = '0,1 1,1 1,0 0,0 0,-1 3,-1 3,0', yaF = '0,0 0,-1 3,-1 3,0';
const yaI = wide({ d: '0,-1 1,-1' });
def('ي', { i: yaI, m: yaI, f: g(yaF, { d: '1,-2 2,-2', k: 1, c: 1 }), s: g(yaS, { d: '1,-2 2,-2', k: 1, c: 1 }) });
def('ى', { i: yaI, m: yaI, f: g(yaF, { k: 1 }), s: g(yaS, { k: 1 }) });
def('ئ', { i: tooth({ h: '0,2' }), m: tooth({ h: '0,2' }), f: g(yaF, { h: '1,1', k: 1 }), s: g(yaS, { h: '0,2', k: 1 }) });

const hah = (di, df, ds) => ({
  i: g('0,1 2,1 2,0', { d: di, k: 0 }), m: g('0,1 2,1 2,0|0,0 2,0', { d: di, k: 0 }),
  f: g('0,0 2,0 2,-2 0,-2', { d: df, k: 0 }), s: g('0,1 2,1 2,-1 0,-1', { d: ds, k: 0 }) });
def('ح', hah()); def('ج', hah('1,-1', '1,-1', '1,0')); def('خ', hah('1,2', '1,1', '1,2'));

const dal = d => same(null, g('1,1 0,1 0,0 1,0', { d, k: 0 }));
def('د', dal()); def('ذ', dal('0,2'));
const ra = (df, ds) => ({ i: null, m: null, f: g('0,0 0,-1 1,-1', { d: df, k: 0, tail: 1 }), s: g('0,1 0,-1 1,-1', { d: ds, k: 0, tail: 1 }) });
def('ر', ra()); def('ز', ra('0,1', '0,2'));

const sin = d => same(g('0,1 0,0 2,0 2,1|1,0 1,1', { d }), g('0,1 0,0 2,0|1,0 1,1|2,1 2,-1 4,-1 4,0', { d, k: 3 }));
def('س', sin()); def('ش', sin('0,2 1,3 2,2'));
const sad = d => same(g('0,0 2,0 2,1 0,1 0,0|2,0 3,0 3,1', { d, k: 0 }), g('0,0 2,0 2,1 0,1 0,0|2,0 3,0|3,1 3,-1 5,-1 5,0', { d, k: 0 }));
def('ص', sad()); def('ض', sad('1,2'));
const tah = d => same(g('0,0 2,0 2,3|2,1 0,1 0,0', { d, k: 0, t: 2 }), g('0,0 2,0 2,3|2,1 0,1 0,0', { d, k: 0, t: 2 }));
def('ط', tah()); def('ظ', tah('0,2'));

const ain = (di, dm, ds) => ({
  i: g('0,1 1,1 1,0 0,0', { d: di, k: 0 }), m: g('0,0 2,0|1,0 1,1|0,2 0,1 2,1 2,2', { d: dm }),
  f: g('0,0 2,0 2,-1 0,-1|1,0 1,1|0,2 0,1 2,1 2,2', { d: dm }), s: g('0,1 1,1 1,0|0,0 2,0 2,-1 0,-1', { d: ds, k: 1 }) });
def('ع', ain()); def('غ', ain('0,2', '1,3', '0,2'));

const ring = '0,0 1,0 1,1 0,1 0,0';
def('ف', same(g(ring, { d: '0,2' }), g(ring + '|1,0 3,0 3,1', { d: '0,2', k: 1 })));
def('ق', same(g(ring, { d: '0,2 1,2' }), g(ring + '|1,0 1,-1 3,-1 3,0', { d: '0,2 1,2', k: 1 })));
def('م', same(g(ring), g(ring + '|1,0 2,0 2,-1', { k: 1 })));
const waw = h => same(null, g(ring + '|0,0 0,-1 1,-1', { h, k: 0, tail: 1 }));
def('و', waw()); def('ؤ', waw('0,2'));

def('ك', same(g('0,2 2,2 2,1 0,1 0,0 2,0', { k: 0 }), g('0,3 0,0 3,0 3,1', { h: '1,2', k: 1, t: 0 })));
def('ل', same(g('0,0 0,3', { t: 0 }), g('0,3 0,-1 2,-1 2,0', { k: 0, t: 0 })));
const tall = '0,0 1,0 1,2 0,2 0,0';
def('ه', { i: g(tall + '|0,1 1,1', { k: 0, sw: .2 }), m: g('0,-1 1,-1 1,1 0,1 0,-1|0,0 1,0', { k: 0, sw: .2 }), f: g(tall, { k: 0, sw: .2 }), s: g(tall, { k: 0, sw: .2 }) });
def('ة', same(null, g(tall, { d: '0,3 1,3', k: 0, c: 0, sw: .2 })));

const lift = (gl, n) => {
  const up = ([x, y]) => [x, y > 0 ? y + n : y];
  return n ? { ...gl, p: gl.p.map(l => l.map(up)), d: gl.d.map(up), h: gl.h.map(up), m: gl.m.map(up) } : gl;
};

const canJoin = (a, b) => !!(a && b && G[a].i && b !== 'ء');

function clean(text) {
  const t = text.normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640\u200c-\u200f]/g, '')
    .replace(/ک/g, 'ك').replace(/ی/g, 'ى').replace(/ٱ/g, 'ا');
  const bad = [...new Set([...t].filter(c => !G[c] && !/\s/.test(c)))];
  return { bad, rows: t.split('\n').map(r => [...r].filter(c => G[c] || c === ' ').join('').split(' ').filter(Boolean)).filter(r => r.length) };
}

let group = 0;
const shape = (words, tall = 0) => words.flatMap((w, wi) => [...w].map((ch, i, a) => {
  const prev = canJoin(a[i - 1], ch), next = canJoin(ch, a[i + 1]);
  group = i === 0 ? 0 : prev ? group : group + 1;
  return { ch, prev, wi, group, wordStart: wi > 0 && i === 0, gl: lift(G[ch][prev ? (next ? 'm' : 'f') : (next ? 'i' : 's')], tall) };
}));

function* walk([x, y], [X, Y]) {
  const dx = Math.sign(X - x), dy = Math.sign(Y - y);
  yield [x, y];
  while (x !== X || y !== Y) { x += dx; y += dy; yield [x, y]; }
}
const id = (x, y) => x + ',' + y;
const near = (set, x, y) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (set.has(id(x + i, y + j))) return true; return false; };

function stretch(gl, n) {
  if (!n) return gl;
  const mv = ([x, y]) => [x > gl.k ? x + n : x, y], mid = ([x, y]) => [x + (gl.c ? n >> 1 : 0), y];
  return { ...gl, p: gl.p.map(l => l.map(mv)), d: gl.d.map(gl.c === undefined ? mv : mid), h: gl.h.map(mv), t: gl.t === undefined ? undefined : mv([gl.t, 0])[0] };
}

// Place one line. a[i] = {n: columns added inside letter i, j: columns added before letter i}
function place(items, a) {
  const occ = new Set(), dots = new Set(), out = [];
  let exit = 0, max = -1, last = 0;
  items.forEach((it, i) => {
    const gl = stretch(it.gl, a[i].n);
    const nodes = [...gl.d, ...gl.h, ...gl.m];
    for (const l of gl.p) for (let q = 1; q < l.length; q++) nodes.push(...walk(l[q - 1], l[q]));
    const hit = X => nodes.some(([x, y]) => occ.has(id(x + X, y))) || gl.d.some(([x, y]) => near(dots, x + X, y));
    let X = i === 0 ? 0 : it.prev ? exit + 1 : it.wordStart ? max + 1 : last + 1;
    while (hit(X)) X++;
    X += a[i].j;
    while (hit(X)) X++;
    const sh = ([x, y]) => [x + X, y];
    const o = { ch: it.ch, wi: it.wi, group: it.group, X, p: gl.p.map(l => l.map(sh)), d: gl.d.map(sh), h: gl.h.map(sh), m: gl.m.map(sh), t: gl.t === undefined ? undefined : gl.t + X, tail: gl.tail };
    if (it.prev) { o.p.push([[exit, 0], [X, 0]]); for (const [x] of walk([exit, 0], [X, 0])) nodes.push([x - X, 0]); }
    o.nodes = [...new Set(nodes.map(([x, y]) => id(x + X, y)))];
    o.nodes.forEach(k => occ.add(k));
    o.d.forEach(([x, y]) => dots.add(id(x, y)));
    out.push(o);
    last = X;
    max = Math.max(max, ...nodes.map(([x]) => x + X));
    exit = X + Math.max(0, ...gl.p.flat().filter(([, y]) => y === 0).map(([x]) => x));
  });
  return { out, w: max + 1, occ };
}

const zero = items => items.map(() => ({ n: 0, j: 0 }));
const natural = (words, tall) => { const s = shape(words, tall); return place(s, zero(s)).w; };

// `long` lets one letter or link take nearly all the stretch
function justify(items, W, rnd, long) {
  const a = zero(items);
  let cur = place(items, a), gaps = 0;
  const slots = [];
  items.forEach((it, i) => {
    if (it.gl.k !== undefined) slots.push({ i, f: 'n', w: it.gl.sw * Math.exp(2 * rnd() - 1) });
    if (it.prev) slots.push({ i, f: 'j', w: Math.exp(2 * rnd() - 1) });
    else if (i) slots.push({ i, f: 'j', w: it.wordStart ? 1e-3 : 1e-6, gap: 1 }); // blank space only as a last resort
  });
  if (long) { const some = slots.filter(s => !s.gap); if (some.length) some[Math.floor(rnd() * some.length)].w *= 30; }
  while (cur.w < W && slots.length) {
    slots.sort((p, q) => (a[p.i][p.f] + 1) / p.w - (a[q.i][q.f] + 1) / q.w);
    const s = slots[0];
    a[s.i][s.f]++;
    const next = place(items, a);
    if (next.w > W || a[s.i][s.f] > W) { a[s.i][s.f]--; slots.shift(); } else { cur = next; if (s.gap) gaps++; }
  }
  return { ...cur, gaps, most: Math.max(...a.flatMap(z => [z.n, z.j])) };
}

// Split words into lines, minimising the widest line. Memoised, so long texts stay fast.
function splitter(words) {
  const wide = new Map(), memo = new Map();
  const width = (i, j) => { const k = id(i, j); if (!wide.has(k)) wide.set(k, natural(words.slice(i, j))); return wide.get(k); };
  const go = (i, n) => {
    const key = id(i, n);
    if (memo.has(key)) return memo.get(key);
    let best = n === 1 ? { w: width(i, words.length), r: [words.slice(i)] } : null;
    if (n > 1) for (let j = i + 1; j <= words.length - n + 1; j++) {
      const rest = go(j, n - 1), w = Math.max(width(i, j), rest.w);
      if (!best || w < best.w) best = { w, r: [words.slice(i, j), ...rest.r] };
    }
    memo.set(key, best);
    return best;
  };
  return n => go(0, n).r;
}

function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function compose(rows, W, rnd, fill, { tall = 0, long = false, stair = 0 } = {}) {
  const occ = new Set(), dots = new Set(), letters = [];
  let base = 0, gaps = 0, most = 0;
  // steps: each line starts further along than the one above (1), or less far (-1)
  const wide = W, step = stair ? Math.ceil(W / 2) : 0, at = r => step * (stair > 0 ? r : rows.length - 1 - r);
  W += step * (rows.length - 1);
  rows.forEach((words, r) => {
    const L = justify(shape(words, tall), wide, rnd, long);
    if (step) {
      const go = ([x, y]) => [x + at(r), y], key = k => id(...go(k.split(',').map(Number)));
      L.occ = new Set([...L.occ].map(key));
      L.out = L.out.map(o => ({ ...o, X: o.X + at(r), p: o.p.map(l => l.map(go)), d: o.d.map(go), h: o.h.map(go), m: o.m.map(go), t: o.t === undefined ? undefined : o.t + at(r), nodes: o.nodes.map(key) }));
    }
    gaps += L.gaps; most = Math.max(most, L.most);
    if (r) { // drop until nothing touches; 4 rows keeps dots with their own line
      base -= 4 + tall;
      const clash = () => [...L.occ].some(k => { const [x, y] = k.split(',').map(Number); return occ.has(id(x, y + base)); }) ||
        L.out.some(o => o.d.some(([x, y]) => near(dots, x, y + base)) || (o.t !== undefined && dots.has(id(o.t, base + 4 + tall))));
      while (clash()) base--;
    }
    const sh = ([x, y]) => [x, y + base];
    for (const o of L.out) {
      const nodes = o.nodes.map(k => id(...sh(k.split(',').map(Number))));
      nodes.forEach(k => occ.add(k));
      o.d.map(sh).forEach(([x, y]) => dots.add(id(x, y)));
      letters.push({ ...o, row: r, base, p: o.p.map(l => l.map(sh)), d: o.d.map(sh), h: o.h.map(sh), m: o.m.map(sh), nodes });
    }
  });
  const ys = [...occ].map(k => +k.split(',')[1]), top = Math.max(...ys), bottom = Math.min(...ys);
  if (fill && !stair) for (const o of letters) { // on steps, a stem would run up past the line above
    const grow = (x, y, dx, dy) => {
      const from = [x, y];
      while (y + dy <= top && x + dx < W && !occ.has(id(x + dx, y + dy)) && !dots.has(id(x + 2 * dx, y + 2 * dy))) { x += dx; y += dy; occ.add(id(x, y)); o.nodes.push(id(x, y)); }
      if (x !== from[0] || y !== from[1]) o.p.push([from, [x, y]]);
    };
    if (o.t !== undefined) grow(o.t, o.base + 3 + tall, 0, 1);
    if (o.tail) grow(Math.max(...o.p.flat().filter(([, y]) => y === o.base - 1).map(([x]) => x)), o.base - 1, 1, 0);
  }
  const H = top - bottom + 1;
  return { letters, W, H, top, bottom, score: W * H - occ.size + 3 * gaps + most };
}

// Returns distinct layouts, best filled first.
function generate(text, { lines = 0, extra = 0, fill = true, tries = 120, look = {} } = {}) {
  let { rows, bad } = clean(text);
  if (!rows.length) return { bad, layouts: [], rows };
  if (rows.length === 1) {
    const words = rows[0], split = splitter(words);
    const cap = Math.min(words.length, 8);
    const opts = lines ? [split(Math.min(lines, words.length))] : Array.from({ length: cap }, (_, i) => split(i + 1));
    const off = r => {
      const ws = r.map(w => natural(w)), W = Math.max(...ws) + extra;
      return Math.abs(Math.log(W / (4 * r.length + 1.5))) + ws.reduce((a, w) => a + 1 - w / W, 0) / r.length;
    };
    rows = opts.sort((a, b) => off(a) - off(b))[0];
  }
  const W = Math.max(...rows.map(r => natural(r, look.tall))) + extra, seen = new Set(), layouts = [];
  for (let s = 1; s <= tries; s++) {
    const l = compose(rows, W, rng(s * 7919), fill, look), key = JSON.stringify(l.letters.map(o => o.p));
    if (!seen.has(key)) { seen.add(key); layouts.push(l); }
  }
  return { bad, rows, layouts: layouts.sort((a, b) => a.score - b.score) };
}

// Four copies turned around the middle of a square.
function wheel(cells) {
  const [x0, y0, x1, y1] = bounds(cells), S = x1 - x0 + y1 - y0 + 2, out = new Map();
  for (const [k, v] of cells) {
    const [x, y] = k.split(',').map(Number).map((n, i) => n - (i ? y0 : x0));
    [[x, y], [S - y, x], [S - x, S - y], [y, S - x]].forEach((c, i) => out.set(id(...c), v[0] + 'abcd'[i] + v.slice(1)));
  }
  return out;
}

// How a drawing looks from a distance: how much ink is in each part of a small square, scaled to fit like a tile.
function glance(cells, n = 9) {
  const [x0, y0, x1, y1] = bounds(cells), w = x1 - x0 + 1, h = y1 - y0 + 1, side = Math.max(w, h), out = new Float64Array(n * n);
  for (const k of cells.keys()) {
    const [x, y] = k.split(',').map(Number);
    // spread each cell over a few samples so that small shifts do not count as a new shape
    for (const i of [.2, .5, .8]) for (const j of [.2, .5, .8]) out[Math.floor((y - y0 + j + (side - h) / 2) / side * n) * n + Math.floor((x - x0 + i + (side - w) / 2) / side * n)] += n * n / (side * side * 9);
  }
  return out;
}
const apart = (a, b) => { let d = 0, all = 0; a.forEach((v, i) => { d += Math.abs(v - b[i]); all += v + b[i]; }); return d / all; };

// Layouts that each look different, starting with the chosen settings. Yields { cells, id, lines, extra, look, rows },
// or null when a try looked too much like an earlier one, so the page can take a breath in between.
function* variety(text, { lines = 0, extra = 0, fill = true, look = {} } = {}) {
  const typed = clean(text).rows, max = typed.length === 1 ? Math.min(typed[0].length, 6) : 0; // typed line breaks win
  const seen = [], made = {};
  const run = function* (l, x, k, i, far) {
    if (x > 16 || (l > max && l !== lines)) return;
    const key = JSON.stringify([l, x, k]), r = made[key] ||= generate(text, { lines: l, extra: x, fill, tries: 12, look: k });
    // four-way needs one short line, steps need at least two
    if (!r.layouts[i] || (k.stair && r.rows.length < 2) || (k.wheel && (r.rows.length > 1 || r.rows[0].length > 3))) return;
    let cells = toCells(r.layouts[i]);
    if (k.wheel) cells = wheel(cells);
    const at = glance(cells);
    if (seen.some(o => apart(o, at) < far)) { yield null; return; }
    seen.push(at);
    yield { cells, id: [...cells.keys()].sort().join(' '), lines: l, extra: x, look: k, rows: r.rows.length };
  };
  yield* run(lines, extra, look, 0, 0);
  if (!seen.length) return;
  const counts = [...new Set([lines, ...Array.from({ length: max }, (_, i) => i + 1)])];
  // Taller letters bring the block closer to a square, up to the point where they stop being readable
  const square = l => { const { rows, layouts: [a] } = made['n' + l] ||= generate(text, { lines: l, extra, fill, tries: 1 }); return Math.max(2, Math.min(5, Math.round((a.W - a.H) / rows.length))); };
  const looks = l => { const n = square(l); return [[0, { tall: n }], [6, { long: true }], [0, { wheel: true, tall: n - 1 }], [0, { stair: 1 }], [0, {}], [4, { tall: n }], [10, { long: true, tall: 2 }], [2, { stair: -1 }], [2, { stair: 1, tall: 3 }], [8, {}], [0, { stair: -1, tall: 2 }], [12, { long: true, tall: 4 }], [4, { wheel: true, tall: n }]]; };
  for (const far of [.42, .28]) for (let i = 0; i < 6; i++) for (let q = 0; q < 13; q++) for (const l of counts) { const [x, k] = looks(l)[q]; yield* run(l, extra + x, k, i, far); }
}

const HAMZA = ['.##', '#..', '###'];

// A layout as paintable cells: even columns/rows are strokes, odd ones are the gaps between them.
// Values: '#' solid, 'h' small hamza, 'm' madda, then the owner as 'word.group' (joined letters are one group).
function toCells(l) {
  const cells = new Map(), cx = x => 2 * (l.W - 1 - x), cy = y => 2 * (l.top - y);
  for (const o of l.letters) {
    const own = `${o.row}-${o.wi}.${o.group}`;
    for (const p of o.p) for (let q = 1; q < p.length; q++)
      for (const [x, y] of walk([cx(p[q - 1][0]), cy(p[q - 1][1])], [cx(p[q][0]), cy(p[q][1])])) cells.set(id(x, y), '#' + own);
    for (const [v, list] of [['#', o.d], ['h', o.h], ['m', o.m]]) for (const [x, y] of list) cells.set(id(cx(x), cy(y)), v + own);
  }
  return cells;
}

// Drag the line at `node` by `n` strokes along axis 0 (x) or 1 (y). Attached lines stretch or shrink
// with it. Stops early rather than touch anything else. Returns new cells.
function drag(cells, node, axis, n, box) {
  const at = (c, a, d) => a ? [c[0], c[1] + d] : [c[0] + d, c[1]], perp = 1 - axis;
  const out = new Map(cells), has = c => out.has(id(...c));
  const linked = (c, a, d) => has(at(c, a, d)) && has(at(c, a, 2 * d));
  const branches = c => linked(c, perp, 1) || linked(c, perp, -1);
  if (!n || !has(node)) return out;
  if (!branches(node) && linked(node, axis, 1) && linked(node, axis, -1)) {
    // grabbed mid-line: use the closest loose end, or else the closest corner
    const ends = [1, -1].map(d => { let c = node, k = 0; while (linked(c, axis, d) && (!k || !branches(c))) { c = at(c, axis, 2 * d); k++; } return { c, k: k + (branches(c) ? 1e3 : 0) }; });
    node = ends.sort((a, b) => a.k - b.k)[0].c;
  }
  let run = [node];
  while (linked(run[0], perp, -1)) run.unshift(at(run[0], perp, -2));
  while (linked(run.at(-1), perp, 1)) run.push(at(run.at(-1), perp, 2));
  const d = Math.sign(n), held = run.map(c => linked(c, axis, d));
  for (let step = 0; step < Math.abs(n); step++) {
    const ahead = run.map(c => linked(c, axis, d)), behind = run.map(c => linked(c, axis, -d));
    const next = run.map(c => at(c, axis, 2 * d)), joints = l => l.slice(1).map(c => at(c, perp, -1));
    const blocked = next.some((m, i) => (box && (m[axis] < box[axis] || m[axis] > box[axis + 2])) ||
      (has(m) && (!ahead[i] || branches(m))) || (held[i] && !ahead[i] && !behind[i])) || joints(next).some(has);
    if (blocked) break;
    const v = run.map(c => out.get(id(...c)));
    joints(run).forEach(c => out.delete(id(...c)));
    run.forEach((c, i) => [c, at(c, axis, d)].forEach(q => behind[i] ? out.set(id(...q), '#' + v[i].slice(1)) : out.delete(id(...q))));
    next.forEach((m, i) => out.set(id(...m), v[i]));
    joints(next).forEach(c => out.set(id(...c), '#' + v[0].slice(1)));
    run = next;
  }
  return out;
}

const around = k => { const [x, y] = k.split(',').map(Number); return [id(x + 1, y), id(x - 1, y), id(x, y + 1), id(x, y - 1)]; };
// Everything that is physically connected, as { keys, tags }.
function parts(cells) {
  const seen = new Set(), out = [];
  for (const start of cells.keys()) {
    if (seen.has(start)) continue;
    const keys = [start], tags = new Set();
    seen.add(start);
    for (const k of keys) { // grows while we walk it
      tags.add(cells.get(k).slice(1));
      for (const q of around(k)) if (cells.has(q) && !seen.has(q)) { seen.add(q); keys.push(q); }
    }
    tags.delete('');
    out.push({ keys, tags });
  }
  return out;
}
const distance = (key, part) => { const [x, y] = key.split(',').map(Number); return Math.min(...part.keys.map(k => { const [a, b] = k.split(',').map(Number); return Math.abs(a - x) + Math.abs(b - y); })); };
const nearest = (key, list) => list.map(p => [distance(key, p), p]).sort((a, b) => a[0] - b[0])[0]?.[1];

// Give hand-drawn cells an owner: what they touch, else the nearest letters for a dot, else a new group.
function adopt(cells) {
  const all = parts(cells), out = new Map(cells);
  let n = 0;
  for (const p of all) {
    let tag = [...p.tags][0];
    if (!tag && p.keys.length === 1) tag = [...(nearest(p.keys[0], all.filter(q => q.tags.size && q.keys.length > 1))?.tags || [])][0];
    while (!tag || (!p.tags.size && p.keys.length > 1 && all.some(q => q !== p && q.tags.has(tag)))) tag = `new${++n}.0`;
    if (!p.tags.size) p.tags.add(tag);
    for (const k of p.keys) if (cells.get(k).length === 1) out.set(k, cells.get(k) + tag);
  }
  return out;
}

// Keys of the joined letters at `key` plus their dots, or of the whole word.
function pick(cells, key, word) {
  if (!cells.has(key)) return [];
  const all = parts(cells), bodies = all.filter(p => p.keys.length > 1), shares = (p, q) => [...p.tags].some(t => q.tags.has(t));
  const home = p => p.keys.length > 1 ? p : nearest(p.keys[0], bodies.filter(b => shares(p, b))) || p;
  const target = home(all.find(p => p.keys.includes(key))), words = new Set([...target.tags].map(t => t.split('.')[0]));
  return all.filter(p => word ? [...home(p).tags].some(t => words.has(t.split('.')[0])) : home(p) === target).flatMap(p => p.keys);
}

// Lift `keys` and put them down dx, dy strokes away. ok is false if they would touch something.
function move(cells, keys, dx, dy, box) {
  const rest = new Map(cells), moved = new Map();
  for (const k of keys) { const [x, y] = k.split(',').map(Number); rest.delete(k); moved.set(id(x + 2 * dx, y + 2 * dy), cells.get(k)); }
  const ok = [...moved.keys()].every(k => {
    const [x, y] = k.split(',').map(Number);
    return !rest.has(k) && !around(k).some(q => rest.has(q)) && (!box || (x >= box[0] && y >= box[1] && x <= box[2] && y <= box[3]));
  });
  return { ok, moved, cells: new Map([...rest, ...moved]) };
}

function bounds(cells) {
  const k = [...cells.keys()].map(c => c.split(',').map(Number)), xs = k.map(c => c[0]), ys = k.map(c => c[1]);
  return k.length ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] : null;
}

// Outlines around the solid cells, as closed loops of cell corners.
function outline(cells) {
  const has = (x, y) => cells.get(id(x, y))?.[0] === '#', edges = new Map(), loops = [];
  const add = (x, y, X, Y) => { const k = id(x, y); edges.set(k, [...(edges.get(k) || []), [X, Y]]); };
  for (const [k, v] of cells) {
    if (v[0] !== '#') continue;
    const [x, y] = k.split(',').map(Number);
    if (!has(x, y - 1)) add(x, y, x + 1, y);
    if (!has(x + 1, y)) add(x + 1, y, x + 1, y + 1);
    if (!has(x, y + 1)) add(x + 1, y + 1, x, y + 1);
    if (!has(x - 1, y)) add(x, y + 1, x, y);
  }
  for (const [k, out] of edges) while (out.length) {
    const loop = [k.split(',').map(Number)];
    do {
      const next = edges.get(id(...loop.at(-1))).pop(), [a, b] = [loop.at(-2), loop.at(-1)];
      if (a && (a[0] === b[0] && b[0] === next[0] || a[1] === b[1] && b[1] === next[1])) loop.pop();
      loop.push(next);
    } while (id(...loop.at(-1)) !== k);
    loop.pop();
    loops.push(loop);
  }
  return loops;
}

// weight = stroke thickness as a share of the lattice pitch; the rest is gap
function paint(cells, { weight = 0.62, ink = '#111', paper = null, pad = 1, unit = 20, box = bounds(cells), grid = false, ghost = null } = {}) {
  if (!box) return '';
  const P = v => Math.floor(v / 2) + (v & 1 ? weight : 0), r = v => +(v * unit).toFixed(2);
  const X = v => P(v) - P(box[0]) + pad, Y = v => P(v) - P(box[1]) + pad;
  const w = r(X(box[2] + 1) + pad), h = r(Y(box[3] + 1) + pad);
  let d = outline(cells).map(l => 'M' + l.map(([x, y]) => `${r(X(x))} ${r(Y(y))}`).join('L') + 'Z').join('');
  for (const [k, v] of cells) {
    if (v[0] === '#') continue;
    const [x, y] = k.split(',').map(Number), q = weight / 3;
    const bit = (dx, dy, bw, bh) => { d += `M${r(X(x) + dx)} ${r(Y(y) + dy)}h${r(bw)}v${r(bh)}h${r(-bw)}Z`; };
    if (v[0] === 'm') bit(0, q, weight, weight / 2);
    else HAMZA.forEach((row, j) => [...row].forEach((c, i) => c === '#' && bit(i * q, j * q, q, q)));
  }
  // the edit grid marks where strokes go; box must start on an even cell
  const dots = grid ? `<pattern id="g" x="${r(pad)}" y="${r(pad)}" width="${unit}" height="${unit}" patternUnits="userSpaceOnUse"><rect width="${r(weight)}" height="${r(weight)}" fill="${ink}" opacity=".07"/></pattern><rect x="${r(pad)}" y="${r(pad)}" width="${w - r(2 * pad)}" height="${h - r(2 * pad)}" fill="url(#g)"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` +
    (paper ? `<rect width="100%" height="100%" fill="${paper}"/>` : '') + dots + `<path d="${d}" fill="${ink}"/>` +
    (ghost ? `<path d="${outline(ghost).map(l => 'M' + l.map(([x, y]) => `${r(X(x))} ${r(Y(y))}`).join('L') + 'Z').join('')}" fill="#d0361b" opacity=".6"/>` : '') + '</svg>';
}
const svg = (l, o) => paint(toCells(l), { box: [0, 0, 2 * l.W - 2, 2 * l.H - 2], ...o });

// One letter in one form, for the letter chart.
function letter(ch, form) {
  const gl = G[ch][form];
  if (!gl) return null;
  const { out, w } = place([{ ch, gl }], [{ n: 0, j: 0 }]);
  return { letters: out, W: w, H: 6, top: 3, bottom: -2 };
}

export const letters = Object.keys(G);
export { generate, variety, wheel, svg, letter, toCells, drag, adopt, pick, move, bounds, outline, paint };
