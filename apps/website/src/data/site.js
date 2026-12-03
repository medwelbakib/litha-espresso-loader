export const PKG = 'litha-espresso-loader';
export const NPM_URL = 'https://www.npmjs.com/package/litha-espresso-loader';
export const CDN_URL = 'https://unpkg.com/litha-espresso-loader/dist/litha-loader.iife.js';
/** Site officiel de Litha Espresso Chartres : à renseigner (lien caché tant que null). */
export const LITHA_URL = null;
export const EXAMPLE_SITE_URL = 'https://caffesite.vercel.app';
export const GITHUB_URL = 'https://github.com/medwelbakib/litha-espresso-loader';

export const DRINKS = [
  { id: 'espresso', emoji: '☕', label: { fr: 'Espresso', en: 'Espresso' }, desc: { fr: 'Petit verre, crema noisette.', en: 'Small glass, hazelnut crema.' } },
  { id: 'lungo', emoji: '🫖', label: { fr: 'Café long', en: 'Lungo' }, desc: { fr: 'Grand verre, café allongé.', en: 'Tall glass, long coffee.' } },
  { id: 'cappuccino', emoji: '🥛', label: { fr: 'Cappuccino', en: 'Cappuccino' }, desc: { fr: 'Café, lait, mousse : 3 couches.', en: 'Coffee, milk, foam: 3 layers.' } },
  { id: 'latte', emoji: '🍮', label: { fr: 'Latte macchiato', en: 'Latte macchiato' }, desc: { fr: 'Lait d’abord, puis café et mousse.', en: 'Milk first, then coffee and foam.' } },
  { id: 'chocolate', emoji: '🍫', label: { fr: 'Chocolat chaud', en: 'Hot chocolate' }, desc: { fr: 'Pour les pauses sans caféine.', en: 'For caffeine-free breaks.' } }
];

export const PRESETS = {
  Litha: { primary: '#4a2c1f', primaryDark: '#2a1810', accent: '#e3872d', coffee: '#3b1f10', crema: '#c58a4f' },
  Nuit: { primary: '#1f2a44', primaryDark: '#111827', accent: '#7dd3fc', coffee: '#2b1a12', crema: '#b9875a' },
  Menthe: { primary: '#1f4d3f', primaryDark: '#123128', accent: '#5eead4', coffee: '#3b1f10', crema: '#d1a36a' },
  Framboise: { primary: '#6b1f3a', primaryDark: '#3f0f22', accent: '#fb7185', coffee: '#3b1f10', crema: '#e0a77a' }
};

export const PRESET_LABELS = {
  Litha: { fr: 'Litha', en: 'Litha' },
  Nuit: { fr: 'Nuit', en: 'Night' },
  Menthe: { fr: 'Menthe', en: 'Mint' },
  Framboise: { fr: 'Framboise', en: 'Raspberry' }
};
