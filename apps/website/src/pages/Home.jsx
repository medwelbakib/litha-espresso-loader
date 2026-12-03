import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LithaLoader } from 'litha-espresso-loader';
import LiveMachine from '../components/LiveMachine.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import { DRINKS, NPM_URL, PKG } from '../data/site.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FEATURES = [
  ['⏳', 'Indéterminé ou réel', 'Remplissage progressif sans fin connue, ou vraie progression 0 → 100 % avec setProgress() et fetch().'],
  ['🧩', 'Sans framework', 'Vanilla JS + Shadow DOM, Web Component <litha-loader>, wrappers React et Vue, compatible Angular et Svelte.'],
  ['🎨', 'Personnalisable', 'Couleurs, textes, langue, messages, boisson personnalisée, thème clair / sombre, ::part() pour le CSS.'],
  ['♿', 'Accessible', 'role="dialog", progressbar ARIA, focus piégé puis restauré, annonces polies, Échap, prefers-reduced-motion.'],
  ['🪶', 'Léger', '≈ 11 ko gzip, zéro dépendance, SVG inline, boucle d’animation stoppée dès que rien ne bouge.'],
  ['🔊', 'Ambiance sonore', 'Écoulement et « ding » synthétisés en Web Audio, désactivés par défaut, aucun fichier à charger.'],
  ['😄', 'Messages drôles', '« Le voilier-cargo accoste avec vos données… » : FR et EN inclus, ou vos propres messages.'],
  ['📱', 'Responsive', 'S’adapte aux petits écrans et aux fenêtres basses ; boutons ≥ 40 px pour le tactile.'],
  ['🧪', 'Testé', 'Tests automatisés Vitest (34 tests), types TypeScript fournis.']
];

const QUICK = `import { LithaLoader } from '${PKG}';

const loader = new LithaLoader({ drink: 'cappuccino' });

loader.show();                 // le café commence à couler
const data = await fetch('/api/data').then(r => r.json());
await loader.done();           // le verre est plein, la modale se ferme`;

export default function Home() {
  const [copied, setCopied] = useState(false);

  const tryModal = async (drink = 'cappuccino') => {
    const loader = new LithaLoader({ drink });
    loader.show({ progress: 0 });
    for (let p = 0; p <= 100; p += 5) {
      loader.setProgress(p);
      await sleep(110);
    }
    await loader.done();
    loader.on('hide', () => loader.destroy());
  };

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(`npm install ${PKG}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-text">
            <p className="kicker">Nuit de l'Info · Défi Litha Espresso Chartres</p>
            <h1>
              <span className="wordmark">LITHA</span> Coffee Loader
            </h1>
            <p className="tagline">Faites couler le café, pas les performances.</p>
            <p className="lead">
              Un composant de chargement léger, accessible et personnalisable : une machine Litha Espresso remplit un
              verre de café pendant que votre application charge.
            </p>
            <div className="cta">
              <Link className="btn" to="/playground">
                Essayer le Playground
              </Link>
              <button type="button" className="btn ghost light" onClick={() => tryModal()}>
                ☕ Voir la modale
              </button>
            </div>
            <div className="install-pill">
              <code>
                <span className="muted-ink">$</span> npm install {PKG}
              </code>
              <button type="button" onClick={copyInstall} aria-label="Copier la commande d'installation">
                {copied ? 'Copié ✓' : 'Copier'}
              </button>
            </div>
          </div>
          <div className="hero-visual">
            <LiveMachine />
          </div>
        </div>
      </section>

      <section className="wrap section" aria-labelledby="how">
        <h2 id="how">Comment ça marche</h2>
        <ol className="steps">
          <li>
            <span className="step-n">1</span>
            <h3>Installez</h3>
            <p>
              <code>npm install {PKG}</code>, ou une simple balise <code>&lt;script&gt;</code> depuis un CDN.
            </p>
          </li>
          <li>
            <span className="step-n">2</span>
            <h3>Lancez la machine</h3>
            <p>
              <code>loader.show()</code> ouvre la modale. Donnez une vraie progression avec <code>setProgress()</code>{' '}
              si vous la connaissez.
            </p>
          </li>
          <li>
            <span className="step-n">3</span>
            <h3>Servez le café</h3>
            <p>
              <code>loader.done()</code> finit le verre, annonce « prêt » et ferme la fenêtre. <code>track()</code> fait
              tout en une ligne.
            </p>
          </li>
        </ol>
        <CodeBlock code={QUICK} title="main.js" />
      </section>

      <section className="wrap section" id="features" aria-labelledby="feat">
        <h2 id="feat">Fonctionnalités</h2>
        <p className="sub">Tout ce que demande le cahier des charges, et un peu de mousse en plus.</p>
        <ul className="features">
          {FEATURES.map(([icon, title, text]) => (
            <li key={title} className="card">
              <span className="f-icon" aria-hidden="true">{icon}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section" aria-labelledby="drinks">
        <h2 id="drinks">Cinq boissons au menu</h2>
        <p className="sub">Chaque boisson a son verre et ses couches. Cliquez pour la voir préparée.</p>
        <ul className="drinks">
          {DRINKS.map((d) => (
            <li key={d.id}>
              <button type="button" className="drink card" onClick={() => tryModal(d.id)}>
                <span className="d-emoji" aria-hidden="true">{d.emoji}</span>
                <strong>{d.label}</strong>
                <span className="muted">{d.desc}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section">
        <div className="cta-band">
          <div>
            <h2>Prêt pour une pause ?</h2>
            <p>Réglez la machine dans le Playground puis copiez le code généré.</p>
          </div>
          <div className="cta">
            <Link className="btn" to="/playground">
              Ouvrir le Playground
            </Link>
            <a className="btn ghost light" href={NPM_URL}>
              Voir sur npm
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
