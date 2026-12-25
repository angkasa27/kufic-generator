// name, background, lettering, and the mark that shows where letters do not fit
export const PAIRS = [['Turquoise glaze', '#0b6268', '#f1f7f3', '#ff7a2f'], ['Saffron and indigo', '#f6bc2f', '#22235b', '#c2261a'], ['Cobalt and gold', '#1c2c80', '#f6c64f', '#ff6b57'], ['Fired brick', '#8a3420', '#f8e9da', '#6fb7e8'], ['Black on white', '#ffffff', '#000000', '#1a56db']];
export const TOOLS = [
  { id: 'drag', key: 'L', area: 'a1', name: 'Drag lines', icon: 'M3 6v12M21 6v12M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4', hint: 'Pull the end of a line to make it longer or shorter. Pull a line sideways to move it.' },
  { id: 'move', key: 'M', area: 'a2', name: 'Move letters', icon: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3', hint: 'Drag joined letters, dots included. Hold Shift for the whole word.' },
  { id: 'draw', key: 'D', area: 'b1', name: 'Draw', icon: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4', hint: 'Drag to draw a stroke. Click a gap to fill it. Right-click erases.' },
  { id: 'erase', key: 'E', area: 'b2', name: 'Erase', icon: 'M9 20l-5-5L14 5l6 6-9 9zM9 10l6 6M11 20h9', hint: 'Drag over anything to erase it.' },
  { id: 'hamza', key: 'H', area: 'c1', name: 'Hamza', icon: 'M16 6h-4a4 4 0 0 0 0 8h3M7 19l10-5', hint: 'Click a spot to place a small hamza.' },
];
export const SAMPLES = ['رمضان كريم', 'أستغفر الله', 'إن المتقين في جنات وعيون', 'عيد مبارك', 'السلام عليكم'];
