import { E } from '../lib/piece.js';

export const $ = id => document.getElementById(id);

// Ask first, but only when there is hand drawing to lose
export function ask(title, info, yes, go) {
  if (!E.edited || !E.cells.size) return go();
  const d = $('ask');
  $('askTitle').textContent = title; $('askText').textContent = info; $('askYes').textContent = yes;
  d.returnValue = ''; d.onclose = () => { if (d.returnValue === 'yes') go(); };
  d.showModal();
}
