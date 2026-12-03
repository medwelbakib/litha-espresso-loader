# ☕ Litha Coffee Loader

> **Faites couler le café, pas les performances !**
> Défi « Litha Coffee Loading » de la Nuit de l'Info, proposé par Litha Espresso Chartres.

Monorepo contenant :

| Dossier | Contenu | Publication |
| --- | --- | --- |
| [`packages/core`](packages/core) | La bibliothèque `litha-espresso-loader` (Vanilla JS, Web Component, wrappers React / Vue) | [npm](https://www.npmjs.com/package/litha-espresso-loader) |
| [`apps/website`](apps/website) | Site React + Vite : accueil, Playground, documentation, installation, exemples | [litha-coffee-loader.vercel.app](https://litha-coffee-loader.vercel.app) |

Le site d'exemple « Pause Café », qui consomme le paquet depuis npm, est en ligne : https://caffesite.vercel.app

## Développement

```bash
npm install          # installe tout (workspaces npm)
npm run dev          # build de la bibliothèque puis site en local (http://localhost:5173)
npm test             # tests de la bibliothèque (Vitest)
npm run build        # build bibliothèque + site (apps/website/dist)
```

Dans le monorepo, le site utilise directement la bibliothèque locale (lien de workspace), donc toute modification de `packages/core` est visible après `npm run build:core`.

## Publier une nouvelle version de la bibliothèque

```bash
cd packages/core
npm version patch
npm publish          # lance tests + build automatiquement
```

## Déployer le site

`vercel.json` à la racine configure le build (bibliothèque puis site) et la réécriture des routes vers `index.html`. Depuis la racine :

```bash
vercel deploy --prod
```

Ou reliez le dépôt GitHub au projet Vercel : chaque push sur `main` redéploie le site.

## Licence

MIT. « Litha Espresso » est la marque de Litha Espresso Chartres, partenaire du défi.
