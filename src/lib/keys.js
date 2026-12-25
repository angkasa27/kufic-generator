import { TOOLS } from './data.js';

// What a key press means: 'undo', 'redo', 'choose', 'draw by hand', a tool's id, or undefined.
export function meaning({ key, code = '', ctrlKey, metaKey, altKey, shiftKey }) {
  // On an Arabic keyboard the Z key types another letter, so then go by its place
  const k = (/^[a-z0-9]$/i.test(key) ? key : code.replace(/^(Key|Digit)/, '')).toUpperCase();
  if (altKey) return;
  if (ctrlKey || metaKey) return k === 'Z' ? (shiftKey ? 'redo' : 'undo') : k === 'Y' && ctrlKey ? 'redo' : undefined;
  if (shiftKey) return;
  return { 1: 'choose', 2: 'draw by hand' }[k] || TOOLS.find(t => t.key === k)?.id;
}
