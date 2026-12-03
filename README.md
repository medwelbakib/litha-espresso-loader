# ☕ Litha Coffee Loader

[English](#english) · [Français](#français)

---

## English

> **Let the coffee flow, not the performance!**
> “Litha Coffee Loading” challenge of the Nuit de l’Info, set by Litha Espresso Chartres.

A loading indicator shaped like a Litha Espresso coffee machine that fills a glass of coffee while your app loads. Accessible, customisable, framework-free, published on npm.

| | Link |
| --- | --- |
| Website, Playground and docs | https://litha-coffee-loader.vercel.app |
| npm package | https://www.npmjs.com/package/litha-espresso-loader |
| Example site (“Pause Café”) | https://caffesite.vercel.app |

### Repository layout

| Folder | Contents | Published on |
| --- | --- | --- |
| [`packages/core`](packages/core) | The `litha-espresso-loader` library (vanilla JS, Web Component, React / Vue wrappers) · [README](packages/core/README.md) | [npm](https://www.npmjs.com/package/litha-espresso-loader) |
| [`apps/website`](apps/website) | React + Vite website: home, Playground, docs, installation, examples (FR / EN) | [Vercel](https://litha-coffee-loader.vercel.app) |

### Development

```bash
npm install          # installs everything (npm workspaces)
npm run dev          # builds the library, then runs the website locally (http://localhost:5173)
npm test             # library tests (Vitest)
npm run build        # builds library + website (apps/website/dist)
```

Inside the monorepo the website uses the local library through a workspace link, so changes in `packages/core` show up after `npm run build:core`.

### Releasing a new library version

```bash
cd packages/core
npm version patch --no-git-tag-version
cd ../..
npm run publish:core   # runs tests + build, then publishes
```

### Deploying the website

`vercel.json` at the root builds the library, then the website, and rewrites routes to `index.html`. From the root: `vercel deploy --prod`, or connect the GitHub repository to the Vercel project so every push to `main` redeploys.

---

## Français

> **Faites couler le café, pas les performances !**
> Défi « Litha Coffee Loading » de la Nuit de l'Info, proposé par Litha Espresso Chartres.

Un indicateur de chargement en forme de machine à café Litha Espresso qui remplit un verre pendant que votre application charge. Accessible, personnalisable, sans framework, publié sur npm.

| | Lien |
| --- | --- |
| Site, Playground et documentation | https://litha-coffee-loader.vercel.app |
| Paquet npm | https://www.npmjs.com/package/litha-espresso-loader |
| Site d'exemple « Pause Café » | https://caffesite.vercel.app |

### Organisation du dépôt

| Dossier | Contenu | Publication |
| --- | --- | --- |
| [`packages/core`](packages/core) | La bibliothèque `litha-espresso-loader` (Vanilla JS, Web Component, wrappers React / Vue) · [README](packages/core/README.fr.md) | [npm](https://www.npmjs.com/package/litha-espresso-loader) |
| [`apps/website`](apps/website) | Site React + Vite : accueil, Playground, documentation, installation, exemples (FR / EN) | [Vercel](https://litha-coffee-loader.vercel.app) |

### Développement

```bash
npm install          # installe tout (workspaces npm)
npm run dev          # build de la bibliothèque puis site en local (http://localhost:5173)
npm test             # tests de la bibliothèque (Vitest)
npm run build        # build bibliothèque + site (apps/website/dist)
```

Dans le monorepo, le site utilise directement la bibliothèque locale (lien de workspace) : toute modification de `packages/core` est visible après `npm run build:core`.

### Publier une nouvelle version de la bibliothèque

```bash
cd packages/core
npm version patch --no-git-tag-version
cd ../..
npm run publish:core   # lance tests + build, puis publie
```

### Déployer le site

`vercel.json` à la racine construit la bibliothèque puis le site, et redirige les routes vers `index.html`. Depuis la racine : `vercel deploy --prod`, ou reliez le dépôt GitHub au projet Vercel pour redéployer à chaque push sur `main`.

---

MIT · “Litha Espresso” is a trademark of Litha Espresso Chartres, the challenge partner. / « Litha Espresso » est la marque de Litha Espresso Chartres, partenaire du défi.
