import { beforeEach, expect, test } from 'vitest';
import { E, clear, commit, fit, redo, room, start, undo } from '../src/lib/piece.js';

const cells = t => new Map(t.split(' ').filter(Boolean).map(k => [k, '#0-0.0']));
const keys = () => [...E.cells.keys()].sort().join(' ');
const draw = t => { const before = E.cells; E.cells = new Map([...before, ...cells(t)]); commit(before); };
beforeEach(() => { Object.assign(E, { cells: new Map(), edited: false, undo: [], redo: [], box: null, view: null, ratio: 0 }); start(cells('0,0 1,0 2,0')); });

test('undo and redo walk through each stroke', () => {
  draw('4,4'); draw('6,4');
  expect(keys()).toBe('0,0 1,0 2,0 4,4 6,4');
  undo(); expect(keys()).toBe('0,0 1,0 2,0 4,4');
  undo(); expect(keys()).toBe('0,0 1,0 2,0'); expect(E.edited).toBe(false);
  undo(); expect(keys()).toBe('0,0 1,0 2,0');
  redo(); redo(); redo(); expect(keys()).toBe('0,0 1,0 2,0 4,4 6,4'); expect(E.edited).toBe(true);
});
test('a new stroke forgets what was undone', () => { draw('4,4'); undo(); draw('6,4'); expect(E.redo).toEqual([]); });
test('a stroke that changes nothing is not a step', () => { draw('0,0'); expect(E.undo.length).toBe(0); expect(E.edited).toBe(false); });
test('clearing can be undone', () => { draw('4,4'); clear(); expect(E.cells.size).toBe(0); undo(); expect(keys()).toBe('0,0 1,0 2,0 4,4'); });
test('another layout is an undo step only when there is drawing to lose', () => {
  start(cells('0,0')); expect(E.undo.length).toBe(0);
  draw('4,4'); start(cells('8,8')); expect(E.edited).toBe(false);
  undo(); expect(keys()).toBe('0,0 4,4'); expect(E.edited).toBe(true);
});
test('the sheet keeps room around the piece and fills its space', () => {
  for (const [r, w] of [[1.5, .68], [.8, .4], [2.6, .85]]) {
    E.view = null; fit(r, w);
    const [a, b, c, d] = E.view, across = (c - a) / 2 + 1, down = (d - b) / 2 + 1;
    expect(a <= -4 && b <= -4 && c >= 6 && d >= 4).toBe(true);
    expect(Math.abs((across - 1 + w) / (down - 1 + w) - r) / r).toBeLessThan(.12);
  }
});
test('the sheet stays still until the drawing comes near its edge', () => {
  fit(1.5, .68); const { view } = E;
  draw('2,2'); expect(E.view).toBe(view);
  draw(`${view[2]},0`); expect(E.view).toBe(null); room(); fit(1.5, .68); expect(E.view[2]).toBeGreaterThan(view[2]);
});
