import { expect, test } from 'vitest';
import { TOOLS } from '../src/lib/data.js';
import { meaning } from '../src/lib/keys.js';

test.each([
  [{ key: 'z', metaKey: true }, 'undo'], [{ key: 'z', ctrlKey: true }, 'undo'],
  [{ key: 'Z', metaKey: true, shiftKey: true }, 'redo'], [{ key: 'y', ctrlKey: true }, 'redo'],
  [{ key: 'ئ', code: 'KeyZ', metaKey: true }, 'undo'], [{ key: 'ي', code: 'KeyD' }, 'draw'], [{ key: '١', code: 'Digit1' }, 'choose'],
  [{ key: 'w', code: 'KeyZ', ctrlKey: true }, undefined], // another Latin keyboard: go by the letter
  [{ key: '1' }, 'choose'], [{ key: '2' }, 'draw by hand'], [{ key: 'e' }, 'erase'], [{ key: 'H' }, 'hamza'],
  [{ key: 'd', metaKey: true }, undefined], [{ key: 'm', altKey: true }, undefined], [{ key: 'z' }, undefined], [{ key: 'Enter', code: 'Enter' }, undefined],
])('%o means %s', (e, want) => expect(meaning(e)).toBe(want));
test('every tool has its own key', () => expect(new Set(TOOLS.map(t => t.key)).size).toBe(TOOLS.length));
