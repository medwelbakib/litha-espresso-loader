# ☕ litha-espresso-loader

[English](https://github.com/medwelbakib/litha-espresso-loader/blob/main/packages/core/README.md) · **Français**

> **Faites couler le café, pas les performances !**
> Loader modal en forme de machine **Litha Espresso** qui remplit un verre de café pendant vos chargements.

Réalisé pour le défi **« Litha Coffee Loading »** de la Nuit de l'Info, proposé par Litha Espresso Chartres.

- Fenêtre modale accessible avec une machine à café animée qui remplit un verre.
- Durée **indéterminée** ou **progression réelle** de 0 à 100 %.
- **Vanilla JS sans dépendance**, Shadow DOM (aucune fuite de styles), Web Component, wrappers **React** et **Vue**, compatible **Angular**.
- 5 boissons (espresso, café long, cappuccino, latte macchiato, chocolat chaud) ou boisson personnalisée.
- Couleurs, textes, langue (fr/en) et messages personnalisables. Messages humoristiques par défaut.
- Vapeur, crema, mousse, grains de café, son synthétisé facultatif (**désactivé par défaut**).
- Respecte `prefers-reduced-motion`, `prefers-color-scheme` et `forced-colors`. Responsive.
- **Café vivant :** surface qui ondule, bulles qui remontent, dernières gouttes après l’écoulement, un cœur qui s’échappe du verre quand c’est prêt.
- **Temps restant** (« 62 % · ≈ 4 s ») estimé d’après la vitesse réelle.
- **Onglet en arrière-plan :** le titre devient « ☕ … prêt ! » et la modale attend le retour de l’utilisateur.
- **Mode automatique :** `LithaLoader.watchFetch()` affiche le loader pour chaque requête lente, en une ligne.
- Vibration facultative sur mobile ; pause quand l’onglet est caché (éco-conception).
- ~12 ko gzip, boucle d'animation arrêtée dès que rien ne bouge. Types TypeScript inclus. Testé (Vitest).

**Site, Playground et documentation :** https://litha-coffee-loader.vercel.app  
**Code source :** https://github.com/medwelbakib/litha-espresso-loader  
**Site d'exemple :** https://caffesite.vercel.app

---

## Installation

```bash
npm install litha-espresso-loader
```

Ou sans outil de build, via CDN :

```html
<script src="https://unpkg.com/litha-espresso-loader/dist/litha-loader.iife.js"></script>
<script>
  const loader = new LithaEspresso.LithaLoader();
</script>
```

## Utilisation

```js
import { LithaLoader } from 'litha-espresso-loader';

const loader = new LithaLoader({ drink: 'cappuccino' });

// 1. Durée indéterminée : le verre se remplit doucement sans jamais déborder
loader.show();
await chargerLesDonnees();
await loader.done();          // le verre se termine, « Votre cappuccino est prêt ! », puis fermeture auto

// 2. Progression réelle (0 → 100)
loader.show({ progress: 0 });
upload.onprogress = (e) => loader.setProgress((e.loaded / e.total) * 100);
upload.onload = () => loader.done();

// 3. Tout-en-un autour d'une promesse
const users = await loader.track(fetch('/api/users').then((r) => r.json()));

// 4. fetch() avec suivi du téléchargement (Content-Length)
const res = await loader.fetch('/gros-fichier.json');

// Arrêt immédiat, sans animation de fin
loader.hide();
```

Raccourci : `await brew(promesse, options)` crée un loader, l'affiche pendant la promesse et sert le café.

### Mode automatique

```js
// une ligne au démarrage : chaque fetch() de plus de 300 ms fait couler un café
const stop = LithaLoader.watchFetch({ drink: 'lungo', filter: (url) => url.includes('/api/') });
stop(); // rend le fetch d'origine
```

### API

| Méthode | Description |
| --- | --- |
| `show({ progress? })` | Affiche le loader (indéterminé si `progress` absent). |
| `setProgress(0..100)` | Progression réelle. Affiche le loader s'il est caché. |
| `setIndeterminate()` | Repasse en mode indéterminé. |
| `done(message?) → Promise` | Termine le remplissage. Résolue quand le café est prêt. |
| `fail(message?)` | État d'erreur, le loader devient fermable. |
| `hide() → Promise` | Ferme la modale (résolue après la transition). |
| `track(promise \| fn) → Promise` | `show` + `done` (ou `fail`), renvoie le résultat. |
| `fetch(url, init) → Promise<Response>` | `fetch` avec progression réelle. |
| `setMessage(text)` / `setDrink(drink)` / `setSound(bool)` | Changements à chaud. |
| `update(options)` | Met à jour n'importe quelle option. |
| `on(event, fn) → off()` | Événements `show`, `progress`, `ready`, `error`, `hide`. |
| `destroy()` | Supprime tout (DOM, timers, audio). |

Propriétés : `eta` (secondes restantes estimées, ou `null`), `state` (`idle`, `pending`, `loading`, `finishing`, `ready`, `error`), `progress` (`null` si indéterminé), `isVisible`, `element`.

## Personnalisation

```js
new LithaLoader({
  drink: 'latte',                // espresso | lungo | cappuccino | latte | chocolate | objet
  lang: 'en',                    // fr (défaut) | en
  title: 'Chargement du tableau de bord…',
  readyTitle: 'C’est prêt !',
  messages: ['Connexion…', 'Récupération des données…'], // false = aucun, null = humour
  messageInterval: 3500,
  colors: {
    primary: '#1e3a5f', primaryDark: '#0f2135', accent: '#ffb703',
    coffee: '#3b1f10', crema: '#c58a4f', milk: '#efe3d3', foam: '#fff8ee',
    surface: '#ffffff', text: '#111', backdrop: 'rgba(0,0,0,.5)', font: 'Inter, sans-serif'
  },
  theme: 'auto',                 // auto | light | dark
  sound: false,                  // son au départ (désactivé par défaut)
  soundToggle: true,             // bouton son dans la modale
  autoClose: 1500,               // ms après « prêt », ou false pour attendre un clic sur « Déguster »
  dismissible: false,            // Échap / bouton fermer pendant le chargement
  delay: 300,                    // n'affiche rien si le chargement dure moins de 300 ms
  indeterminateDuration: 6000,   // vitesse de remplissage en mode indéterminé
  reducedMotion: 'auto',         // auto | true | false
  showEta: true,                 // « ≈ 4 s » en progression réelle
  notifyTitle: true,             // onglet caché : titre « ☕ … prêt ! », fermeture au retour
  haptics: false,                // vibration sur mobile quand c'est prêt
  floatingBeans: true,
  lockScroll: true,
  inline: false,                 // rendu non modal dans `container`
  container: document.body,
  zIndex: 2147483000,
  onReady: () => console.log('☕')
});
```

Boisson personnalisée :

```js
loader.setDrink({
  name: 'thé matcha',
  glass: 'tall',               // short | tall
  layers: [
    { color: '#7fb446', portion: 0.8 },
    { color: 'foam', portion: 0.2 } // nom de couleur du thème ou couleur CSS
  ]
});
```

Les parties sont stylables depuis l'extérieur via `::part()` : `overlay`, `card`, `title`, `progress`, `message`, `enjoy-button`, `sound-button`, `close-button`.

```css
[data-litha-loader]::part(card) { border-radius: 8px; }
```

## Frameworks

### React

```jsx
import { CoffeeLoader, useLithaLoader } from 'litha-espresso-loader/react';

function Page() {
  const [loading, setLoading] = useState(true);
  const [pct, setPct] = useState(null); // null = indéterminé
  return <CoffeeLoader open={loading} progress={pct} drink="cappuccino" onHide={() => {}} />;
}

// impératif
const loader = useLithaLoader({ drink: 'espresso' });
await loader.track(api.save());
```

`<CoffeeLoader>` accepte `open`, `progress`, `done` et toutes les options.

### Vue 3

```vue
<script setup>
import { ref } from 'vue';
import { CoffeeLoader } from 'litha-espresso-loader/vue';
const loading = ref(true);
</script>

<template>
  <CoffeeLoader :open="loading" :progress="null" drink="latte" :options="{ lang: 'fr' }" @ready="..." />
</template>
```

Ou globalement : `app.use(LithaLoaderPlugin)` puis `this.$coffee.show()`.

### Angular, Svelte, HTML pur : Web Component

```js
import 'litha-espresso-loader/element'; // déclare <litha-loader>
```

```html
<litha-loader open drink="lungo" progress="40" lang="fr" auto-close="1500"></litha-loader>
```

Attributs : `open`, `progress` (absent = indéterminé), `done`, `drink`, `lang`, `title`, `theme`, `auto-close`, `dismissible`. Événements : `litha-show`, `litha-progress`, `litha-ready`, `litha-error`, `litha-hide`. Propriété `options` pour le reste (couleurs, messages…).

Angular : ajoutez `CUSTOM_ELEMENTS_SCHEMA` puis `<litha-loader [attr.open]="loading ? '' : null" [attr.progress]="pct"></litha-loader>`.

## Accessibilité

- `role="dialog"`, `aria-modal`, titre et description reliés.
- `role="progressbar"` avec `aria-valuenow` en mode déterminé, `aria-valuetext` en mode indéterminé, `aria-busy` pendant le chargement.
- Région `role="status"` pour annoncer le début et la fin, sans spammer les lecteurs d'écran avec les messages rotatifs.
- Focus placé dans la modale, piégé (Tab / Maj+Tab), puis rendu à l'élément d'origine. Échap ferme quand c'est prêt.
- `prefers-reduced-motion` : plus aucune animation (écoulement, vapeur, grains, transitions) ; le verre suit directement la progression.
- Boutons de 40 à 44 px, support `forced-colors` et thème sombre.

## Performances

- Aucune dépendance, aucune image ni fichier audio : SVG inline et son synthétisé par Web Audio.
- `requestAnimationFrame` uniquement pendant le remplissage, arrêté sinon ; le DOM n'est écrit que si la valeur change.
- Animations décoratives en CSS (composées par le GPU).
- L'`AudioContext` n'est créé que si l'utilisateur active le son.
- DOM construit à la première ouverture puis réutilisé.

## Développement

Ce paquet se trouve dans le dossier [`packages/core`](https://github.com/medwelbakib/litha-espresso-loader/tree/main/packages/core) du monorepo.

```bash
npm install       # depuis la racine du dépôt
npm test          # tests Vitest (happy-dom), y compris le bundle généré et les wrappers React / Vue
npm run build     # construit dist/ (ESM + IIFE + types) et le site
```

Publication : `npm run publish:core` depuis la racine (lance tests et build via `prepublishOnly`).

## Licence

MIT. Projet réalisé dans le cadre de la Nuit de l'Info ; « Litha Espresso » est la marque de Litha Espresso Chartres, partenaire du défi.
