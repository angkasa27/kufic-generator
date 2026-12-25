// Everything on screen follows the settings (S), the piece (E) and the layouts (L)
import * as Kufic from '../lib/kufic.js';
import { PAIRS } from '../lib/data.js';
import { S } from '../lib/settings.js';
import { E } from '../lib/piece.js';
import { L, maxLines, picked, place, regenerate, spelling } from '../lib/layouts.js';
import { $ } from './dom.js';
import { autosave } from './files.js';
import { paint } from './sheet.js';
import { fewer, noShape, reach, toTop, wall } from './wall.js';

const KAF = Kufic.toCells(Kufic.generate('ك', { lines: 1, fill: false }).layouts[0]);
export let current; // the settings of the chosen layout, which the tiles show and change

const press = (id, on) => { $(id).ariaPressed = on; };
function dial(id, v, max, min = 0) {
  const i = $(id);
  i.min = min; i.max = max; i.value = v; i.previousElementSibling.style.width = max > min ? (v - min) / (max - min) * 100 + '%' : 0;
}

export function change(o) { Object.assign(S, o, { view: 'choose' }); fewer(); regenerate(); render(); toTop(); }

export function render() {
  const draw = S.view === 'draw', preset = PAIRS.find(p => p[1] === S.paper && p[2] === S.ink), css = document.documentElement.style, sheet = $('sheet');
  css.setProperty('--paper', S.paper); css.setProperty('--ink', S.ink); css.setProperty('--mark', preset?.[3] || '#e0452a');
  $('app').dataset.view = S.view;
  $('wall').hidden = $('choose').hidden = draw; sheet.hidden = $('tools').hidden = !draw;
  press('toChoose', !draw); press('toDraw', draw);
  $('undo').disabled = !E.undo.length; $('redo').disabled = !E.redo.length;
  $('saveSvg').disabled = $('savePng').disabled = $('clear').disabled = !E.cells.size;

  const typed = S.arabic ? S.ar : S.latin, box = $('text');
  if (box.value !== typed) box.value = typed;
  box.dir = S.arabic ? 'rtl' : 'ltr'; box.lang = S.arabic ? 'ar' : S.lang; box.classList.toggle('many', typed.includes('\n'));
  press('latin', !S.arabic); press('arabic', S.arabic); press('id', S.lang === 'id'); press('en', S.lang === 'en');
  words();

  const max = maxLines();
  current = L.list[place()] || { lines: Math.min(S.lines, max), extra: S.extra, look: S.look, rows: L.list[0]?.rows || 1 };
  dial('lines', current.lines, max); $('lines').disabled = !max;
  $('linesO').value = max ? current.lines || 'auto' : 'as typed';
  $('bars').replaceChildren(...Array.from({ length: current.lines || current.rows }, () => document.createElement('span')));
  dial('extra', current.extra, 16); $('extraO').value = current.extra; $('reach').style.width = 40 + current.extra / 16 * 60 + '%';
  press('fill', S.fill); $('fillO').textContent = S.fill ? 'on' : 'off';
  $('stems').firstElementChild.setAttribute('d', S.fill ? 'M8 0h14v60h-14zM32 0h14v60h-14zM56 0h14v60h-14zM80 0h14v60h-14z' : 'M8 0h14v60h-14zM32 34h14v26h-14zM56 20h14v40h-14zM80 34h14v26h-14z');
  dial('weight', S.weight, 85, 40); $('weightO').value = S.weight + '%';
  $('kaf').innerHTML = Kufic.paint(KAF, { weight: S.weight / 100, ink: 'currentColor', pad: 0 });

  [...$('pairs').children].forEach((b, i) => { b.ariaPressed = PAIRS[i] ? PAIRS[i] === preset : !preset; });
  $('pairs').lastElementChild.style.cssText = preset ? '--p: var(--paper); --i: var(--ink)' : `--p: ${S.paper}; --i: ${S.ink}`;
  $('ink').value = S.ink; $('paper').value = S.paper;
  for (const b of $('tools').querySelectorAll('[data-tool]')) b.ariaPressed = b.dataset.tool === S.tool;

  $('none').hidden = true;
  if (draw) { sheet.classList.toggle('grab', S.tool === 'drag' || S.tool === 'move'); sheet.ariaLabel = L.text + ' in square Kufic'; paint(); } else { wall(); reach(); }
  autosave();
}

function words() {
  const flat = L.units.flat(), k = JSON.stringify([S.lang, flat]), box = $('words');
  $('spellTitle').textContent = L.bad.length && L.list.length ? noShape() : S.arabic ? 'Drawn exactly as you type it' : flat.length > 4 ? `Please check all ${flat.length} words` : flat.some(u => !u.known) ? 'Guessed spelling, please check' : 'Spelling';
  if (box.dataset.k !== k) {
    box.dataset.k = k;
    box.replaceChildren(...flat.map(u => {
      const row = document.createElement('label'), name = document.createElement('span'), sel = document.createElement('select');
      name.textContent = u.latin; sel.dir = 'rtl'; sel.lang = 'ar';
      for (const [label, some] of [['Recommended', u.options.slice(0, 1)], ['Other spellings', u.options.slice(1)]]) {
        if (!some.length) continue;
        const g = document.createElement('optgroup');
        g.label = label; g.append(...some.map(o => new Option(o, o))); sel.append(g);
      }
      sel.onchange = () => change({ picks: picked(u, sel.value) });
      row.append(name, sel);
      return row;
    }));
  }
  [...box.children].forEach((row, i) => { row.lastChild.value = spelling(flat[i]); });
}
