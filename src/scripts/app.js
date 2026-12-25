// Connects the controls and opens the saved piece
import * as Kufic from '../lib/kufic.js';
import { S } from '../lib/settings.js';
import { E, clear, redo, room, undo } from '../lib/piece.js';
import { L, regenerate } from '../lib/layouts.js';
import { parse } from '../lib/storage.js';
import { $, ask } from './dom.js';
import { saveCopy, saved, savePng, saveSvg } from './files.js';
import { change, current, render } from './render.js';
import { drawing, paint } from './sheet.js';
import { fewer, reach, toChosen, toTop } from './wall.js';

function open(d) {
  if (d) { Object.assign(S, d.S); Object.assign(E, { box: null, view: null }, d.E); }
  L.key = '';
  regenerate(E.edited || E.cells.size > 0);
  room(); fewer(); render(); toTop();
}

// ---- Steps, undo and drawing tools
$('toDraw').onclick = () => { S.view = 'draw'; render(); };
$('toChoose').onclick = () => { S.view = 'choose'; render(); toChosen(); };
const back = go => { if (drawing()) return; go(); S.view = 'draw'; render(); };
$('undo').onclick = () => back(undo); $('redo').onclick = () => back(redo);
addEventListener('keydown', e => {
  if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z' || e.target.id === 'text' || $('ask').open) return;
  e.preventDefault();
  if ((e.shiftKey ? E.redo : E.undo).length) back(e.shiftKey ? redo : undo);
});
$('tools').onclick = e => { const t = e.target.closest('[data-tool]'); if (t) { S.tool = t.dataset.tool; render(); } };
$('clear').onclick = () => ask('Clear your drawing?', 'This removes everything on the sheet. Undo brings it back.', 'Clear all', () => { clear(); render(); });
new ResizeObserver(() => { if (S.view === 'draw' && !drawing()) paint(); else reach(); }).observe($('art'));

// ---- Text, spelling and layout settings
$('text').oninput = e => change({ [S.arabic ? 'ar' : 'latin']: e.target.value });
$('latin').onclick = () => { if (S.arabic) change({ arabic: false }); };
// Arabic starts from the Latin spelling, but your own Arabic stays if the Latin has not changed since
$('arabic').onclick = () => { if (!S.arabic) change({ arabic: true, ...(L.text && L.text !== S.from && { ar: L.text, from: L.text }) }); };
for (const l of ['id', 'en']) $(l).onclick = () => change({ lang: l });
$('samples').onclick = e => { if (e.target.closest('button')) change({ arabic: true, ar: e.target.textContent }); };
// The sliders change the layout you picked, so its shape comes along
const chosen = () => ({ lines: current.lines, extra: current.extra, look: current.look });
$('lines').oninput = e => change({ ...chosen(), lines: +e.target.value });
$('extra').oninput = e => change({ ...chosen(), extra: +e.target.value });
$('fill').onclick = () => change({ ...chosen(), fill: !S.fill });

// ---- Thickness and colours
$('weight').oninput = e => { S.weight = +e.target.value; render(); };
$('pairs').onclick = e => { const { paper, ink } = e.target.closest('button')?.dataset || {}; if (paper) { Object.assign(S, { paper, ink }); render(); } };
$('own').onbeforetoggle = () => $('own').style.setProperty('--h', innerHeight - $('colours').getBoundingClientRect().top + 'px');
for (const i of ['ink', 'paper']) $(i).oninput = e => { S[i] = e.target.value; render(); };
$('swap').onclick = () => { [S.ink, S.paper] = [S.paper, S.ink]; render(); };

// ---- The letter chart, drawn when opened, in the thickness you are using
$('glyphs').onbeforetoggle = e => {
  if (e.newState === 'open') $('chart').innerHTML = Kufic.letters.map(ch => `<div><b>${ch}</b>${['s', 'i', 'm', 'f'].map(f => {
    const l = Kufic.letter(ch, f);
    return l ? Kufic.svg(l, { weight: S.weight / 100, pad: 0, unit: 8, ink: 'currentColor' }) : '<i></i>';
  }).join('')}</div>`).join('');
};

// ---- Saving and opening
$('saveSvg').onclick = saveSvg; $('savePng').onclick = savePng;
$('copy').onbeforetoggle = () => { const r = $('saved').getBoundingClientRect(); $('copy').style.inset = `${r.bottom + 8}px ${document.documentElement.clientWidth - r.right}px auto auto`; $('copyBad').hidden = true; };
$('saveCopy').onclick = () => { saveCopy(); $('copy').hidePopover(); };
$('openCopy').onclick = () => $('copyFile').click();
$('copyFile').onchange = async e => {
  const [file] = e.target.files, d = file && parse(await file.text());
  e.target.value = ''; // so the same file can be opened again
  if (!file) return;
  if (!d) { $('copyBad').hidden = false; return; }
  $('copy').hidePopover();
  ask('Replace your drawing?', 'The piece in this file will take the place of yours, and Undo cannot bring yours back. Save a copy first if you want to keep it.', 'Open the file', () => open(d));
};

open(saved());
