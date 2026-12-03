export const PKG = 'litha-espresso-loader';
export const NPM_URL = 'https://www.npmjs.com/package/litha-espresso-loader';
export const CDN_URL = 'https://unpkg.com/litha-espresso-loader/dist/litha-loader.iife.js';
/** Site officiel de Litha Espresso Chartres : à renseigner (lien caché tant que null). */
export const LITHA_URL = null;
export const EXAMPLE_SITE_URL = 'https://caffesite.vercel.app';
/** Mettre l'URL du dépôt GitHub ici une fois créé ; les liens GitHub restent cachés tant que c'est null. */
export const GITHUB_URL = 'https://github.com/medwelbakib/litha-espresso-loader';

export const DRINKS = [
  { id: 'espresso', label: 'Espresso', emoji: '☕', desc: 'Petit verre, crema noisette.' },
  { id: 'lungo', label: 'Café long', emoji: '🫖', desc: 'Grand verre, café allongé.' },
  { id: 'cappuccino', label: 'Cappuccino', emoji: '🥛', desc: 'Café, lait, mousse : 3 couches.' },
  { id: 'latte', label: 'Latte macchiato', emoji: '🍮', desc: 'Lait d’abord, puis café et mousse.' },
  { id: 'chocolate', label: 'Chocolat chaud', emoji: '🍫', desc: 'Pour les pauses sans caféine.' }
];

export const PRESETS = {
  Litha: { primary: '#4a2c1f', primaryDark: '#2a1810', accent: '#e3872d', coffee: '#3b1f10', crema: '#c58a4f' },
  Nuit: { primary: '#1f2a44', primaryDark: '#111827', accent: '#7dd3fc', coffee: '#2b1a12', crema: '#b9875a' },
  Menthe: { primary: '#1f4d3f', primaryDark: '#123128', accent: '#5eead4', coffee: '#3b1f10', crema: '#d1a36a' },
  Framboise: { primary: '#6b1f3a', primaryDark: '#3f0f22', accent: '#fb7185', coffee: '#3b1f10', crema: '#e0a77a' }
};
