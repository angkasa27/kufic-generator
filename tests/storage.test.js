import { beforeEach, expect, test } from 'vitest';
import * as Kufic from '../src/lib/kufic.js';
import { E, clear, commit, start } from '../src/lib/piece.js';
import { S, defaults } from '../src/lib/settings.js';
import { L, picked, regenerate } from '../src/lib/layouts.js';
import { dump, parse } from '../src/lib/storage.js';

const plain = e => ({ cells: [...e.cells], edited: e.edited });
beforeEach(() => { Object.assign(S, defaults(), { lang: 'id' }); Object.assign(E, { cells: new Map(), edited: false, undo: [], redo: [], box: null, view: null }); L.key = ''; });

test('a saved piece comes back the same', () => {
  Object.assign(S, { latin: 'Budi\nSantoso', extra: 3, look: { stair: -1, tall: 2 }, weight: 50, paper: '#112233', ink: '#ffeedd', tool: 'erase', view: 'draw' });
  regenerate();
  S.picks = picked(L.units[0][0], L.units[0][0].options[1]);
  const before = E.cells; E.cells = new Map([...before, ['-6,-6', '#']]); commit(before); clear();
  const d = parse(dump());
  expect(d.S).toEqual({ ...S });
  expect(plain(d.E)).toEqual(plain(E)); expect(d.E.undo.map(plain)).toEqual(E.undo.map(plain)); expect(d.E.undo.length).toBe(2);
});
test('hand drawing stays when the text changes, a plain layout does not', () => {
  regenerate(); const first = E.cells;
  S.latin = 'Budi'; regenerate(); expect(E.cells).not.toBe(first);
  const before = E.cells; E.cells = new Map([...before, ['-6,-6', '#']]); commit(before); const mine = E.cells;
  S.latin = 'Dewi'; regenerate(); expect(E.cells).toBe(mine);
});
test('only the last 50 steps are saved', () => {
  for (let i = 0; i < 60; i++) { E.edited = true; start(new Map([[`${2 * i},0`, '#0-0.0']])); }
  expect(parse(dump()).E.undo.length).toBe(50);
});

const old = (o = {}) => JSON.stringify({ f: ['بودي', '0', '2', '64', '#161513', '#f4f1ea', 'Budi', 'id'], fill: true, at: 1, E: null, chosen: {}, ...o });
test('opens a piece from the first version', () => {
  const d = parse(old());
  expect(d.S).toMatchObject({ arabic: false, latin: 'Budi', lang: 'id', extra: 2, weight: 64, ink: '#161513', paper: '#f4f1ea', view: 'choose' });
  expect([...d.E.cells]).toEqual([...Kufic.toCells(Kufic.generate('بودي', { extra: 2 }).layouts[1])]);
});
test('opens a hand-drawn or Arabic piece from the first version', () => {
  const cell = [['0,0', '#0-0.0']], d = parse(old({ f: ['خط', '0', '0', '64', '#161513', '#f4f1ea'], E: { cells: cell, undo: [[], cell], redo: [], open: true } }));
  expect(d.S).toMatchObject({ arabic: true, ar: 'خط', view: 'draw' });
  expect(plain(d.E)).toEqual({ cells: cell, edited: true }); expect(d.E.undo.map(e => e.edited)).toEqual([false, true]);
});
test('refuses files that are not a piece', () => {
  for (const junk of [null, '', 'hello', '{}', '[]', '5', '{"S":{}}', '{"S":{},"E":{"cells":5,"undo":[],"redo":[]}}', '{"f":5}']) expect(parse(junk)).toBe(null);
});
test('takes only sound values from a file', () => {
  const d = parse(JSON.stringify({ S: { paper: 'red;background:url(x)', ink: '"><script>', weight: 900, lines: 'x', tool: 'bomb', view: 1, lang: 'fr', latin: {}, look: { tall: 999, bomb: 1 } }, E: { cells: [['0,0', '#1.0'], ['a', '#'], ['2,2', '<b>'], ['4,4', '#new1.0']], undo: [], redo: [] } }));
  expect(d.S).toEqual({ ...defaults(), weight: 85, look: { tall: 5 } });
  expect([...d.E.cells.keys()]).toEqual(['0,0', '4,4']);
});
