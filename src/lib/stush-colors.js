// Swatch colors for the supplier color names used across the STUSH catalog.
const BASE = {
  black: '#111111', 'washed black': '#2b2b2b', 'black beauty': '#1c1c1c', 'blackish green': '#1f2b24',
  white: '#f5f3ef', 'washed white': '#ebe9e3', 'white gray': '#dcdcda',
  gray: '#8a8a8a', 'dark gray': '#4a4a4a', 'light gray': '#c9c9c9', 'flower gray': '#9b9b9b',
  'washed cement gray': '#8d8b86', 'oat gray': '#bdb5a6', 'gray green': '#7a8a78', 'gray blue': '#6d7f99', 'gray camel': '#a68f72',
  khaki: '#c3b091', apricot: '#efcfa6', 'mild apricot': '#f3dcc0', sand: '#d8c7a4', beige: '#e3d5b8',
  coffee: '#6f4e37', 'light coffee': '#a07c5a',
  red: '#b3141f', 'dark red': '#7a1520', 'wine red': '#722f37', carmine: '#960018', garnet: '#733635',
  pink: '#e7a6b4', 'rose pink': '#e58aa0',
  purple: '#6b4c8c', 'plum purple': '#5e3a5e',
  blue: '#3d63b0', 'royal blue': '#2a4fb5', 'navy blue': '#1d2645', 'dark blue': '#1f3366', 'sky blue': '#b9d6ee',
  'denim blue': '#5872a0', 'colorful blue': '#3f7bd1', 'washed blue': '#7d9cc0', 'water blue': '#9ec9e2',
  green: '#2e6b3f', 'dark green': '#1f4d32',
};

function one(part) {
  const key = part.trim().toLowerCase().replace(/^leopard\s+/, '');
  if (BASE[key]) return BASE[key];
  const last = key.split(/\s+/).pop();
  return BASE[last] || '#b8b0a3';
}

// "Black with Apricot" → split swatch.
export function swatchStyle(name = '') {
  const parts = String(name).split(/\s+with\s+/i);
  if (parts.length > 1) {
    const a = one(parts[0]);
    const b = one(parts[1]);
    return { background: `linear-gradient(135deg, ${a} 0 50%, ${b} 50% 100%)` };
  }
  return { background: one(name) };
}
