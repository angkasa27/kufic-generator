// Autosave, copies of the piece as a file, and SVG and PNG
import * as Kufic from '../lib/kufic.js';
import { S } from '../lib/settings.js';
import { E } from '../lib/piece.js';
import { dump, parse } from '../lib/storage.js';
import { $ } from './dom.js';

// ponytail: one saved piece per browser, last tab wins; add named pieces if you need several
const KEY = 'kufic-2', OLD = 'kufic'; // the first version's piece is read once and left as it was
let stored = true;
export function autosave() {
  try { localStorage.setItem(KEY, dump()); stored = true; } catch { stored = false; }
  $('saved').textContent = stored ? 'Saved in this browser' : 'Autosave is not working. Save a copy.';
}
export function saved() {
  try { return parse(localStorage.getItem(KEY) || localStorage.getItem(OLD)); } catch { return null; }
}
addEventListener('beforeunload', e => { if (!stored && (E.edited || E.undo.length)) e.preventDefault(); });

const save = (url, ext) => Object.assign(document.createElement('a'), { href: url, download: 'kufic.' + ext }).click();
const blob = (text, type) => URL.createObjectURL(new Blob([text], { type }));
const svgUrl = () => blob(Kufic.paint(E.cells, { weight: S.weight / 100, ink: S.ink, paper: S.paper, unit: 80 }), 'image/svg+xml');
export const saveCopy = () => save(blob(dump(), 'application/json'), 'json');
export const saveSvg = () => save(svgUrl(), 'svg');
export async function savePng() {
  const img = new Image(); img.src = svgUrl(); await img.decode();
  const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
  c.getContext('2d').drawImage(img, 0, 0); save(c.toDataURL('image/png'), 'png');
}
