// The wall of layouts
import * as Kufic from '../lib/kufic.js';
import { S } from '../lib/settings.js';
import { E, start } from '../lib/piece.js';
import { L, grow, place, sig } from '../lib/layouts.js';
import { $, ask } from './dom.js';
import { render } from './render.js';

const six = $('six');
let timer = 0, want = 12, total = 0, drawn = '', end = false;

export const fewer = () => { want = 12; };
export const toTop = () => six.scrollTo(0, 0);
export function toChosen(focus) {
  const t = six.querySelector('[aria-pressed=true]');
  if (!t) return;
  six.scrollTo(t.offsetLeft, t.offsetTop);
  if (focus) t.focus({ preventScroll: true });
}
// Arrow keys go from tile to tile; on a phone the tiles run down and then sideways
six.onkeydown = e => {
  const all = [...six.children], at = all.indexOf(e.target), side = six.scrollWidth > six.clientWidth + 1;
  const line = all.filter(t => side ? t.offsetLeft === all[0].offsetLeft : t.offsetTop === all[0].offsetTop).length;
  const step = { ArrowRight: side ? line : 1, ArrowLeft: side ? -line : -1, ArrowDown: side ? 1 : line, ArrowUp: side ? -1 : -line }[e.key];
  if (at < 0 || !step || e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault();
  all[at + step]?.focus();
};

function tile(cells, name, label, on, pick) {
  const b = document.createElement('button');
  b.className = 'tile'; b.ariaLabel = name; b.ariaPressed = on; b.textContent = label; b.onclick = pick;
  b.insertAdjacentHTML('beforeend', Kufic.paint(cells, { weight: S.weight / 100, ink: 'currentColor', pad: 0 }));
  return b;
}
export function wall() {
  const { list } = L, at = place(), front = at < 0 && E.cells.size, draw = () => { S.view = 'draw'; render(); };
  const k = [L.key, S.weight, at, front && sig(E.cells)].join('|'), { scrollTop, scrollLeft } = six;
  total = list.length + (front ? 1 : 0);
  if (k !== drawn) { drawn = k; six.replaceChildren(); }
  for (let n = six.children.length; n < Math.min(total, want); n++) {
    const i = front ? n - 1 : n, name = E.edited ? 'Your drawing' : 'Chosen';
    six.append(i < 0 ? tile(E.cells, name, name, true, draw)
      : tile(list[i].cells, 'Layout ' + (i + 1), i === at ? 'Chosen' : '', i === at, () => {
        if (i === at) return draw();
        ask('Replace your drawing?', 'This layout will take the place of what you drew by hand. Undo brings your drawing back.', 'Use this layout', () => { start(list[i].cells); draw(); });
      }));
  }
  if (six.scrollTop !== scrollTop || six.scrollLeft !== scrollLeft) six.scrollTo(scrollLeft, scrollTop);
  $('none').hidden = total > 0;
  $('samples').hidden = !!L.text;
  $('why').textContent = !L.text ? 'Type a name, or start with one of these.' : L.bad.length ? noShape() : 'This does not fit. Try fewer lines.';
  bar(); ahead();
}
export const noShape = () => /[a-z]/i.test(L.bad.join('')) ? 'Switch to Latin to type Latin letters.' : 'No shape yet for ' + L.bad.join(' ');
function bar() {
  const n = six.children.length, all = L.done && total <= n, ended = all && end;
  $('bar').classList.toggle('more', n > 0 && !ended);
  $('shown').textContent = !n ? '' : !all ? 'Showing the first ' + n : n === 1 ? 'Only 1 layout' : 'All ' + n + ' layouts';
  $('hintDown').textContent = !n ? '' : !ended ? 'Scroll down for more' : n > 6 ? 'You are at the bottom' : 'That is all of them';
  $('hintSide').textContent = !n ? '' : !ended ? 'Swipe for more' : 'That is all of them';
}
// Within one screen of the end, put six more on the wall
export function reach() {
  if (S.view !== 'choose') return;
  const side = six.scrollWidth > six.clientWidth + 1, see = side ? six.clientWidth : six.clientHeight, left = side ? six.scrollWidth - six.scrollLeft - see : six.scrollHeight - six.scrollTop - see;
  end = left < 2;
  if (six.children.length >= want && left < see) { want += 6; wall(); } else bar();
}
six.onscroll = reach;
// Make the next layouts in the background, a little ahead of the scrolling, so typing and scrolling never wait
function ahead() {
  if (timer || L.done || S.view !== 'choose' || L.list.length > want + 12) return;
  timer = setTimeout(() => {
    timer = 0;
    if (S.view !== 'choose') return;
    grow();
    const n = L.list.length;
    if (L.done || n <= 6 || (n % 6 === 0 && six.children.length < want)) { wall(); reach(); } else ahead();
  }, 15);
}
