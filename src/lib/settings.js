import { PAIRS } from './data.js';

export const defaults = () => ({ view: 'choose', latin: 'Ramadan Kareem', ar: '', from: '', arabic: false, lang: /^id/i.test(globalThis.navigator?.language) ? 'id' : 'en', picks: {}, lines: 0, extra: 0, look: {}, fill: true, weight: 68, paper: PAIRS[0][1], ink: PAIRS[0][2], tool: 'drag' });

// Everything you chose. The one copy the whole page reads and changes.
export const S = defaults();
