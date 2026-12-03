import CodeBlock, { CodeTabs } from '../components/CodeBlock.jsx';
import { useLang } from '../i18n.jsx';
import { PKG, NPM_URL, CDN_URL, GITHUB_URL } from '../data/site.js';

const MANAGERS = [
  { title: 'npm', lang: 'bash', code: `npm install ${PKG}` },
  { title: 'pnpm', lang: 'bash', code: `pnpm add ${PKG}` },
  { title: 'yarn', lang: 'bash', code: `yarn add ${PKG}` },
  { title: 'bun', lang: 'bash', code: `bun add ${PKG}` }
];

function frameworks(t) {
  return [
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

${t({ fr: '// déclaratif', en: '// declarative' })}
export function App() {
  const [loading, setLoading] = useState(true);
  const [pct, setPct] = useState(null); ${t({ fr: '// null = indéterminé', en: '// null = indeterminate' })}
  return <CoffeeLoader open={loading} progress={pct} drink="cappuccino" />;
}

${t({ fr: '// impératif', en: '// imperative' })}
export function SaveButton() {
  const loader = useLithaLoader({ drink: 'lungo' });
  return <button onClick={() => loader.track(api.save())}>${t({ fr: 'Enregistrer', en: 'Save' })}</button>;
}`
    },
    {
      title: 'Next.js',
      file: 'app/components/Coffee.jsx',
      lang: 'js',
      code: `'use client'; ${t({ fr: '// le loader manipule le DOM : composant client', en: '// the loader touches the DOM: client component' })}

import { CoffeeLoader } from '${PKG}/react';

export default function Coffee({ loading }) {
  return <CoffeeLoader open={loading} drink="latte" />;
}

${t({ fr: "// L'import est sans effet côté serveur : aucun accès à window", en: '// Importing has no side effect on the server: window is not' })}
${t({ fr: '// avant l’appel de show().', en: '// accessed until show() is called.' })}`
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
                :options="{ lang: '${t({ fr: 'fr', en: 'en' })}' }" @ready="onReady" @hide="onHide" />
</template>

<!-- ${t({ fr: 'ou globalement : app.use(LithaLoaderPlugin) puis this.$coffee.show()', en: 'or globally: app.use(LithaLoaderPlugin) then this.$coffee.show()' })} -->`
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
}

export default function Install() {
  const { t } = useLang();
  return (
    <div className="wrap narrow">
      <header className="page-head compact">
        <p className="kicker">Installation</p>
        <h1>{t({ fr: 'Trois minutes, montre en main.', en: 'Three minutes, stopwatch in hand.' })}</h1>
        <p className="lead">{t({ fr: "Le temps de faire couler un espresso.", en: 'About the time it takes to pull an espresso.' })}</p>
      </header>

      <section className="section-sm" aria-labelledby="i1">
        <h2 id="i1">{t({ fr: '1. Installer le paquet', en: '1. Install the package' })}</h2>
        <CodeTabs tabs={MANAGERS} label={t({ fr: 'Gestionnaire de paquets', en: 'Package manager' })} />
        <p>
          {t({ fr: 'Ou sans outil de build, depuis un CDN : le script expose ', en: 'Or without a build tool, from a CDN: the script exposes ' })}
          <code>window.LithaEspresso</code>
          {t({ fr: ' et déclare ', en: ' and registers ' })}
          <code>&lt;litha-loader&gt;</code>.
        </p>
        <CodeBlock
          lang="html"
          title="index.html"
          code={`<script src="${CDN_URL}"></script>
<script>
  const loader = new LithaEspresso.LithaLoader({ drink: 'lungo'${t({ fr: '', en: ", lang: 'en'" })} });
  loader.show();
  setTimeout(() => loader.done(), 3000);
</script>`}
        />
      </section>

      <section className="section-sm" aria-labelledby="i2">
        <h2 id="i2">{t({ fr: '2. Importer', en: '2. Import' })}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Import</th>
                <th scope="col">{t({ fr: 'Contenu', en: 'Contents' })}</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>{PKG}</code></td><td><code>LithaLoader</code>, <code>createLoader</code>, <code>brew</code>, <code>DRINKS</code>, <code>defineLithaLoaderElement</code>…</td></tr>
              <tr><td><code>{PKG}/react</code></td><td><code>CoffeeLoader</code>, <code>useLithaLoader</code></td></tr>
              <tr><td><code>{PKG}/vue</code></td><td><code>CoffeeLoader</code>, <code>useLithaLoader</code>, <code>LithaLoaderPlugin</code></td></tr>
              <tr><td><code>{PKG}/element</code></td><td>{t({ fr: 'Déclare le Web Component ', en: 'Registers the ' })}<code>&lt;litha-loader&gt;</code>{t({ fr: '', en: ' Web Component' })}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="muted">
          {t({
            fr: 'Types TypeScript inclus. Modules ES uniquement (ESM), plus un build IIFE pour le CDN.',
            en: 'TypeScript types included. ES modules only (ESM), plus an IIFE build for the CDN.'
          })}
        </p>
      </section>

      <section className="section-sm" aria-labelledby="i3">
        <h2 id="i3">{t({ fr: '3. Utiliser dans votre framework', en: '3. Use it in your framework' })}</h2>
        <CodeTabs tabs={frameworks(t)} label="Frameworks" />
      </section>

      <section className="section-sm" aria-labelledby="i4">
        <h2 id="i4">{t({ fr: 'Liens', en: 'Links' })}</h2>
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
              <span className="muted">{t({ fr: 'Code source', en: 'Source code' })}</span>
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
