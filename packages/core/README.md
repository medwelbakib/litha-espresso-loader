# ☕ litha-espresso-loader

**English** · [Français](https://github.com/medwelbakib/litha-espresso-loader/blob/main/packages/core/README.fr.md)

> **Let the coffee flow, not the performance!**
> A modal loader shaped like a **Litha Espresso** coffee machine that fills a glass of coffee while your app loads.

Built for the **“Litha Coffee Loading”** challenge of the Nuit de l’Info, set by Litha Espresso Chartres.

- Accessible modal with an animated coffee machine filling a glass.
- **Indeterminate** loading or **real progress** from 0 to 100 %.
- **Dependency-free vanilla JS**, Shadow DOM (no style leaks), Web Component, **React** and **Vue** wrappers, works with **Angular**.
- 5 drinks (espresso, lungo, cappuccino, latte macchiato, hot chocolate) or your own custom drink.
- Customisable colours, texts, language (fr/en) and messages. Funny messages by default.
- Steam, crema, foam, coffee beans, optional synthesised sound (**off by default**).
- Respects `prefers-reduced-motion`, `prefers-color-scheme` and `forced-colors`. Responsive.
- **Living coffee:** rippling surface, rising bubbles, last drops after the pour, a heart floating out of the glass when ready.
- **Time left** (“62 % · ≈ 4 s”) estimated from the real speed.
- **Background tab:** tab title turns into “☕ … ready!” and the modal waits for the user to come back.
- **Automatic mode:** `LithaLoader.watchFetch()` shows the loader for every slow request, one line of code.
- Optional vibration on mobile; pauses when the tab is hidden (eco-design).
- ~12 kB gzipped, animation loop stops as soon as nothing moves. TypeScript types included. Tested (Vitest).

**Website, Playground and docs:** https://litha-coffee-loader.vercel.app  
**Source code:** https://github.com/medwelbakib/litha-espresso-loader  
**Example site:** https://caffesite.vercel.app

---

## Installation

```bash
npm install litha-espresso-loader
```

Or without a build tool, from a CDN:

```html
<script src="https://unpkg.com/litha-espresso-loader/dist/litha-loader.iife.js"></script>
<script>
  const loader = new LithaEspresso.LithaLoader({ lang: 'en' });
</script>
```

## Usage

```js
import { LithaLoader } from 'litha-espresso-loader';

const loader = new LithaLoader({ drink: 'cappuccino', lang: 'en' });

// 1. Unknown duration: the glass fills slowly and never overflows
loader.show();
await loadData();
await loader.done();          // the glass is finished, “Your cappuccino is ready!”, then auto-close

// 2. Real progress (0 → 100)
loader.show({ progress: 0 });
upload.onprogress = (e) => loader.setProgress((e.loaded / e.total) * 100);
upload.onload = () => loader.done();

// 3. All-in-one around a promise
const users = await loader.track(fetch('/api/users').then((r) => r.json()));

// 4. fetch() with download progress (Content-Length)
const res = await loader.fetch('/big-file.json');

// Close immediately, without the ending animation
loader.hide();
```

Shortcut: `await brew(promise, options)` creates a loader, shows it during the promise and serves the coffee.

### Automatic mode

```js
// one line at startup: every fetch() slower than 300 ms brews a coffee
const stop = LithaLoader.watchFetch({ drink: 'lungo', filter: (url) => url.includes('/api/') });
stop(); // restores the original fetch
```

### API

| Method | Description |
| --- | --- |
| `show({ progress? })` | Shows the loader (indeterminate if `progress` is omitted). |
| `setProgress(0..100)` | Real progress. Shows the loader if hidden. |
| `setIndeterminate()` | Switches back to indeterminate mode. |
| `done(message?) → Promise` | Finishes the fill. Resolves when the coffee is ready. |
| `fail(message?)` | Error state; the loader becomes closable. |
| `hide() → Promise` | Closes the modal (resolves after the transition). |
| `track(promise \| fn) → Promise` | `show` + `done` (or `fail`), returns the result. |
| `fetch(url, init) → Promise<Response>` | `fetch` with real progress. |
| `setMessage(text)` / `setDrink(drink)` / `setSound(bool)` | Live changes. |
| `update(options)` | Updates any option. |
| `on(event, fn) → off()` | Events `show`, `progress`, `ready`, `error`, `hide`. |
| `destroy()` | Removes everything (DOM, timers, audio). |

Properties: `eta` (estimated seconds left, or `null`), `state` (`idle`, `pending`, `loading`, `finishing`, `ready`, `error`), `progress` (`null` when indeterminate), `isVisible`, `element`.

## Customisation

```js
new LithaLoader({
  drink: 'latte',                // espresso | lungo | cappuccino | latte | chocolate | object
  lang: 'en',                    // fr (default) | en
  title: 'Loading the dashboard…',
  readyTitle: 'All set!',
  messages: ['Connecting…', 'Fetching data…'], // false = none, null = default jokes
  messageInterval: 3500,
  colors: {
    primary: '#1e3a5f', primaryDark: '#0f2135', accent: '#ffb703',
    coffee: '#3b1f10', crema: '#c58a4f', milk: '#efe3d3', foam: '#fff8ee',
    surface: '#ffffff', text: '#111', backdrop: 'rgba(0,0,0,.5)', font: 'Inter, sans-serif'
  },
  theme: 'auto',                 // auto | light | dark
  sound: false,                  // sound on at start (off by default)
  soundToggle: true,             // sound button inside the modal
  autoClose: 1500,               // ms after “ready”, or false to wait for a click on “Enjoy”
  dismissible: false,            // Escape / close button while loading
  delay: 300,                    // shows nothing if loading takes less than 300 ms
  indeterminateDuration: 6000,   // fill speed in indeterminate mode
  reducedMotion: 'auto',         // auto | true | false
  showEta: true,                 // “≈ 4 s” in real-progress mode
  notifyTitle: true,             // background tab: “☕ … ready!” title, closes on return
  haptics: false,                // vibrate on mobile when ready
  floatingBeans: true,
  lockScroll: true,
  inline: false,                 // non-modal rendering inside `container`
  container: document.body,
  zIndex: 2147483000,
  onReady: () => console.log('☕')
});
```

Custom drink:

```js
loader.setDrink({
  name: 'matcha tea',
  glass: 'tall',               // short | tall
  layers: [
    { color: '#7fb446', portion: 0.8 },
    { color: 'foam', portion: 0.2 } // theme colour name or CSS colour
  ]
});
```

Parts can be styled from outside with `::part()`: `overlay`, `card`, `title`, `progress`, `message`, `enjoy-button`, `sound-button`, `close-button`.

```css
[data-litha-loader]::part(card) { border-radius: 8px; }
```

## Frameworks

### React

```jsx
import { CoffeeLoader, useLithaLoader } from 'litha-espresso-loader/react';

function Page() {
  const [loading, setLoading] = useState(true);
  const [pct, setPct] = useState(null); // null = indeterminate
  return <CoffeeLoader open={loading} progress={pct} drink="cappuccino" lang="en" onHide={() => {}} />;
}

// imperative
const loader = useLithaLoader({ drink: 'espresso' });
await loader.track(api.save());
```

`<CoffeeLoader>` accepts `open`, `progress`, `done` and every option. In Next.js, use it in a `'use client'` component.

### Vue 3

```vue
<script setup>
import { ref } from 'vue';
import { CoffeeLoader } from 'litha-espresso-loader/vue';
const loading = ref(true);
</script>

<template>
  <CoffeeLoader :open="loading" :progress="null" drink="latte" :options="{ lang: 'en' }" @ready="..." />
</template>
```

Or globally: `app.use(LithaLoaderPlugin)` then `this.$coffee.show()`.

### Angular, Svelte, plain HTML: Web Component

```js
import 'litha-espresso-loader/element'; // registers <litha-loader>
```

```html
<litha-loader open drink="lungo" progress="40" lang="en" auto-close="1500"></litha-loader>
```

Attributes: `open`, `progress` (absent = indeterminate), `done`, `drink`, `lang`, `title`, `theme`, `auto-close`, `dismissible`. Events: `litha-show`, `litha-progress`, `litha-ready`, `litha-error`, `litha-hide`. Use the `options` property for the rest (colours, messages…).

Angular: add `CUSTOM_ELEMENTS_SCHEMA`, then `<litha-loader [attr.open]="loading ? '' : null" [attr.progress]="pct"></litha-loader>`.

## Accessibility

- `role="dialog"`, `aria-modal`, title and description linked.
- `role="progressbar"` with `aria-valuenow` in real-progress mode, `aria-valuetext` in indeterminate mode, `aria-busy` while loading.
- A `role="status"` region announces start and end without flooding screen readers with the rotating messages.
- Focus moves into the modal, is trapped (Tab / Shift+Tab), then returned to the original element. Escape closes once ready.
- `prefers-reduced-motion`: no animation at all (stream, steam, beans, transitions); the glass follows progress directly.
- 40–44 px buttons, `forced-colors` support and dark theme.

## Performance

- No dependencies, no image or audio files: inline SVG and Web Audio synthesised sound.
- `requestAnimationFrame` only while filling, stopped otherwise; the DOM is only written when a value changes.
- Decorative animations in CSS (GPU composited).
- The `AudioContext` is only created if the user turns sound on.
- DOM built on first open, then reused.

## Development

This package lives in the [`packages/core`](https://github.com/medwelbakib/litha-espresso-loader/tree/main/packages/core) folder of the monorepo.

```bash
npm install       # from the repository root
npm test          # Vitest tests (happy-dom), including the built bundle and React/Vue wrappers
npm run build     # build dist/ (ESM + IIFE + types) and the website
```

Publishing: `npm run publish:core` from the root (runs tests and build through `prepublishOnly`).

## Licence

MIT. Built for the Nuit de l’Info; “Litha Espresso” is a trademark of Litha Espresso Chartres, the challenge partner.
