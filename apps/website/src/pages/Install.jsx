import CodeBlock, { CodeTabs } from '../components/CodeBlock.jsx';
import { PKG, NPM_URL, CDN_URL, GITHUB_URL } from '../data/site.js';

const MANAGERS = [
  { title: 'npm', lang: 'bash', code: `npm install ${PKG}` },
  { title: 'pnpm', lang: 'bash', code: `pnpm add ${PKG}` },
  { title: 'yarn', lang: 'bash', code: `yarn add ${PKG}` },
  { title: 'bun', lang: 'bash', code: `bun add ${PKG}` }
];

const FRAMEWORKS = [
  {
    title: 'JavaScript',
    file: 'main.js',
    lang: 'js',
    code: `import { LithaLoader } from '${PKG}';

const loader = new LithaLoader({ drink: 'espresso' });

document.querySelector('#save').addEventListener('click', async () => {
  await loader.track(fetch('/api/save', { method: 'POST' }));
});`
  },
  {
    title: 'React',
    file: 'App.jsx',
    lang: 'js',
    code: `import { useState } from 'react';
import { CoffeeLoader, useLithaLoader } from '${PKG}/react';

// déclaratif
export function App() {
  const [loading, setLoading] = useState(true);
  const [pct, setPct] = useState(null); // null = indéterminé
  return <CoffeeLoader open={loading} progress={pct} drink="cappuccino" />;
}

// impératif
export function SaveButton() {
  const loader = useLithaLoader({ drink: 'lungo' });
  return <button onClick={() => loader.track(api.save())}>Enregistrer</button>;
}`
  },
  {
    title: 'Next.js',
    file: 'app/components/Coffee.jsx',
    lang: 'js',
    code: `'use client'; // le loader manipule le DOM : composant client

import { CoffeeLoader } from '${PKG}/react';

export default function Coffee({ loading }) {
  return <CoffeeLoader open={loading} drink="latte" />;
}

// L'import est sans effet côté serveur : aucun accès à window
// avant l'appel de show().`
  },
  {
    title: 'Vue 3',
    file: 'Page.vue',
    lang: 'js',
    code: `<script setup>
import { ref } from 'vue';
import { CoffeeLoader } from '${PKG}/vue';

const loading = ref(true);
</script>

<template>
  <CoffeeLoader :open="loading" :progress="null" drink="cappuccino"
                :options="{ lang: 'fr' }" @ready="onReady" @hide="onHide" />
</template>

<!-- ou globalement : app.use(LithaLoaderPlugin) puis this.$coffee.show() -->`
  },
  {
    title: 'Angular',
    file: 'app.component.ts',
    lang: 'js',
    code: `// main.ts
import '${PKG}/element';

// app.component.ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: \`
    <litha-loader [attr.open]="loading ? '' : null"
                  [attr.progress]="pct"
                  drink="lungo"
                  (litha-hide)="loading = false"></litha-loader>\`
})
export class AppComponent {
  loading = true;
  pct: number | null = null;
}`
  },
  {
    title: 'Svelte',
    file: 'Page.svelte',
    lang: 'js',
    code: `<script>
  import '${PKG}/element';
  let loading = true;
</script>

<litha-loader open={loading || undefined} drink="espresso"
              on:litha-hide={() => (loading = false)} />`
  }
];

export default function Install() {
  return (
    <div className="wrap narrow">
      <header className="page-head compact">
        <p className="kicker">Installation</p>
        <h1>Trois minutes, montre en main.</h1>
        <p className="lead">Le temps de faire couler un espresso.</p>
      </header>

      <section className="section-sm" aria-labelledby="i1">
        <h2 id="i1">1. Installer le paquet</h2>
        <CodeTabs tabs={MANAGERS} label="Gestionnaire de paquets" />
        <p>
          Ou sans outil de build, depuis un CDN : le script expose <code>window.LithaEspresso</code> et déclare{' '}
          <code>&lt;litha-loader&gt;</code>.
        </p>
        <CodeBlock
          lang="html"
          title="index.html"
          code={`<script src="${CDN_URL}"></script>
<script>
  const loader = new LithaEspresso.LithaLoader({ drink: 'lungo' });
  loader.show();
  setTimeout(() => loader.done(), 3000);
</script>`}
        />
      </section>

      <section className="section-sm" aria-labelledby="i2">
        <h2 id="i2">2. Importer</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th scope="col">Import</th><th scope="col">Contenu</th></tr>
            </thead>
            <tbody>
              <tr><td><code>{PKG}</code></td><td><code>LithaLoader</code>, <code>createLoader</code>, <code>brew</code>, <code>DRINKS</code>, <code>defineLithaLoaderElement</code>…</td></tr>
              <tr><td><code>{PKG}/react</code></td><td><code>CoffeeLoader</code>, <code>useLithaLoader</code></td></tr>
              <tr><td><code>{PKG}/vue</code></td><td><code>CoffeeLoader</code>, <code>useLithaLoader</code>, <code>LithaLoaderPlugin</code></td></tr>
              <tr><td><code>{PKG}/element</code></td><td>Déclare le Web Component <code>&lt;litha-loader&gt;</code></td></tr>
            </tbody>
          </table>
        </div>
        <p className="muted">Types TypeScript inclus. Modules ES uniquement (ESM), plus un build IIFE pour le CDN.</p>
      </section>

      <section className="section-sm" aria-labelledby="i3">
        <h2 id="i3">3. Utiliser dans votre framework</h2>
        <CodeTabs tabs={FRAMEWORKS} label="Frameworks" />
      </section>

      <section className="section-sm" aria-labelledby="i4">
        <h2 id="i4">Liens</h2>
        <div className="link-cards">
          <a className="card link-card" href={NPM_URL}>
            <strong>npm</strong>
            <span className="muted">{PKG}</span>
          </a>
          <a className="card link-card" href={CDN_URL}>
            <strong>CDN unpkg</strong>
            <span className="muted">litha-loader.iife.js</span>
          </a>
          {GITHUB_URL && (
            <a className="card link-card" href={GITHUB_URL}>
              <strong>GitHub</strong>
              <span className="muted">Code source</span>
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
