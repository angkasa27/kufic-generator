// node kufic.test.js
const assert = require('node:assert');
const K = require('./kufic.js');
const samples = ['رمضان كريم', 'أستغفر الله', 'إن المتقين في جنات وعيون', 'بسم الله الرحمن الرحيم', 'عيد مبارك', 'ا', 'ء', 'دار', 'شيء جميل\nخط', K.letters.join(''), K.letters.join(' ')];
// optional shard: node kufic.test.js 0/4
const [part, of] = (process.argv[2] || '0/1').split('/').map(Number);
for (const t of samples.filter((_, i) => i % of === part)) for (const fill of [true, false]) for (const extra of [0, 5]) {
  const { layouts, bad } = K.generate(t, { fill, extra, tries: 15 });
  assert(layouts.length, t); assert.deepEqual(bad, []);
  for (const l of layouts) {
    assert(!/NaN|undefined/.test(K.svg(l)), `${t}: broken svg`);
    // merged outline must cover exactly the painted cells
    const cells = K.toCells(l), area = K.outline(cells).reduce((a, p) => a + p.reduce((q, [x, y], i) => { const [X, Y] = p[(i + 1) % p.length]; return q + (x * Y - X * y) / 2; }, 0), 0);
    assert.equal(area, [...cells.values()].filter(v => v[0] === '#').length, `${t}: outline differs from cells`);
    const ds = l.letters.flatMap((o, i) => o.d.map(([x, y]) => ({ x, y, i })));
    for (const a of ds) for (const b of ds) assert(a.i === b.i || Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) > 1, `${t}: dots of two letters run together`);
    for (const o of l.letters) if (o.d.length === 2) assert.equal(Math.abs(o.d[0][0] - o.d[1][0]), 1, `${t}: dots of ${o.ch} split`);
    const owner = new Map(), rowMax = {};
    l.letters.forEach((o, i) => {
      for (const n of o.nodes) {
        const [x] = n.split(',').map(Number);
        assert(x >= 0 && x < l.W, `${t}: outside block`);
        rowMax[o.row] = Math.max(rowMax[o.row] ?? 0, x);
        // a letter may only meet its joined neighbour, and only on the baseline
        if (owner.has(n) && owner.get(n) !== i) assert(owner.get(n) === i - 1 && +n.split(',')[1] === o.base, `${t}: ${l.letters[owner.get(n)].ch} touches ${o.ch}`);
        owner.set(n, i);
      }
    });
    if (![...t].every(c => c === 'ا')) for (const m of Object.values(rowMax)) assert.equal(m, l.W - 1, `${t}: line not flush`);
  }
}
// the wall of layouts: no repeats, starts with the chosen settings, keeps typed line breaks, comes to an end
{
  const take = (t, n, o) => { const out = []; for (const l of K.variety(t, o)) { out.push(l); if (out.length === n) break; } return out; };
  const w = take('رمضان كريم', 60, { extra: 2 });
  assert.equal(w.length, 60); assert.equal(new Set(w.map(l => l.id)).size, 60); assert.equal(w[0].extra, 2);
  assert(new Set(w.slice(0, 6).map(l => l.rows)).size > 1, 'the first six differ in line count');
  assert(take('شيء جميل\nخط', 20).every(l => l.rows === 2)); assert(take('رمضان كريم', 1, { lines: 2 })[0].rows === 2);
  assert.equal(take('', 1).length, 0); assert.equal(take('123', 1).length, 0); assert(take('علي 99', 1).length);
  assert(take('دار', 1e4).length < 1e4);
}
// dragging lines; '#' cells, strokes on even columns/rows
const grid = t => new Map(t.split('/').flatMap((row, y) => [...row].map((c, x) => [`${x},${y}`, c]).filter(([, c]) => c === '#')));
const pic = (m, w, h) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => m.has(`${x},${y}`) ? '#' : '.').join('')).join('/');
const drags = (from, node, axis, n, to) => { const h = to.split('/').length, w = to.split('/')[0].length; assert.equal(pic(K.drag(grid(from), node, axis, n, [0, 0, w - 1, h - 1]), w, h), to); };
drags('###....', [2, 0], 0, 2, '#######');                 // lengthen from the end
drags('#######', [6, 0], 0, -2, '###....');                 // shorten
drags('###.#..', [2, 0], 0, 2, '###.#..');                 // stop before another stroke
drags('#####', [0, 0], 0, 9, '....#');                       // shrink to a dot, no further
drags('###..../#.#..../###....', [2, 0], 0, 2, '#######/#.....#/#######'); // widen a box
drags('#....../#....../#######', [0, 0], 0, 2, '....#../....#../....###'); // corner stem pulls its base in
drags('..#..../..#..../#######', [2, 0], 0, 1, '....#../....#../#######'); // slide a tooth along the base
drags('#.#..../#.#..../#######', [0, 0], 0, 3, '#.#..../#.#..../#######'); // teeth cannot pass each other
drags('#....', [0, 0], 0, 2, '....#');                       // move a dot
// moving letters: picking any cell of a group returns the group and exactly its own dots
for (const t of ['رمضان كريم', 'إن المتقين في جنات وعيون', 'أستغفر الله']) for (const l of K.generate(t, { tries: 10 }).layouts) {
  const c = K.toCells(l), tagged = f => [...c].filter(([, v]) => f(v.slice(1))).map(([k]) => k).sort();
  assert.deepEqual([...K.adopt(c)], [...c]);
  for (const [k, v] of c) {
    const own = v.slice(1), word = own.split('.')[0];
    assert.deepEqual(K.pick(c, k).sort(), tagged(o => o === own), `${t}: wrong group at ${k}`);
    assert.deepEqual(K.pick(c, k, true).sort(), tagged(o => o.split('.')[0] === word), `${t}: wrong word at ${k}`);
  }
}
{
  const c = K.adopt(grid('###....../........./#.....###')); // two bars and a loose dot
  assert.equal(K.pick(c, '0,2').length, 4, 'dot belongs to the nearest bar');
  assert(K.move(c, K.pick(c, '6,2'), 0, -1).ok);
  assert(!K.move(c, K.pick(c, '6,2'), -3, 0).ok, 'cannot land on a dot');
  assert(!K.move(c, K.pick(c, '6,2'), 1, 0, [0, 0, 8, 2]).ok, 'stays on the canvas');
  assert.equal(K.move(c, K.pick(c, '0,0'), 0, 5).cells.size, c.size);
}
assert.deepEqual(K.generate('abc خط').bad, ['a', 'b', 'c']);
console.log('ok');
