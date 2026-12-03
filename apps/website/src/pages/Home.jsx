import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LithaLoader } from 'litha-espresso-loader';
import LiveMachine from '../components/LiveMachine.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import { useLang } from '../i18n.jsx';
import { DRINKS, NPM_URL, PKG } from '../data/site.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FEATURES = [
  ['⏳', { fr: 'Indéterminé ou réel', en: 'Indeterminate or real' }, { fr: 'Remplissage progressif sans fin connue, ou vraie progression 0 → 100 % avec setProgress() et fetch().', en: 'Gradual filling when the end is unknown, or real 0 → 100 % progress with setProgress() and fetch().' }],
  ['🧩', { fr: 'Sans framework', en: 'Framework-free' }, { fr: 'Vanilla JS + Shadow DOM, Web Component <litha-loader>, wrappers React et Vue, compatible Angular et Svelte.', en: 'Vanilla JS + Shadow DOM, <litha-loader> Web Component, React and Vue wrappers, works with Angular and Svelte.' }],
  ['🎨', { fr: 'Personnalisable', en: 'Customisable' }, { fr: 'Couleurs, textes, langue, messages, boisson personnalisée, thème clair / sombre, ::part() pour le CSS.', en: 'Colours, texts, language, messages, custom drinks, light / dark theme, ::part() for CSS.' }],
  ['♿', { fr: 'Accessible', en: 'Accessible' }, { fr: 'role="dialog", progressbar ARIA, focus piégé puis restauré, annonces polies, Échap, prefers-reduced-motion.', en: 'role="dialog", ARIA progressbar, focus trapped then restored, polite announcements, Escape, prefers-reduced-motion.' }],
  ['🪶', { fr: 'Léger', en: 'Lightweight' }, { fr: '≈ 11 ko gzip, zéro dépendance, SVG inline, boucle d’animation stoppée dès que rien ne bouge.', en: '≈ 11 kB gzipped, zero dependencies, inline SVG, animation loop stops as soon as nothing moves.' }],
  ['🔊', { fr: 'Ambiance sonore', en: 'Sound effects' }, { fr: 'Écoulement et « ding » synthétisés en Web Audio, désactivés par défaut, aucun fichier à charger.', en: 'Pouring sound and “ding” synthesised with Web Audio, off by default, no file to download.' }],
  ['😄', { fr: 'Messages drôles', en: 'Funny messages' }, { fr: '« Le voilier-cargo accoste avec vos données… » : FR et EN inclus, ou vos propres messages.', en: '“The sailing cargo ship is docking with your data…”: FR and EN built in, or bring your own.' }],
  ['📱', { fr: 'Responsive', en: 'Responsive' }, { fr: 'S’adapte aux petits écrans et aux fenêtres basses ; boutons ≥ 40 px pour le tactile.', en: 'Adapts to small screens and short windows; buttons ≥ 40 px for touch.' }],
  ['🧪', { fr: 'Testé', en: 'Tested' }, { fr: 'Tests automatisés Vitest (34 tests), types TypeScript fournis.', en: 'Automated Vitest tests (34 tests), TypeScript types included.' }]
];

export default function Home() {
  const { lang, t } = useLang();
  const [copied, setCopied] = useState(false);

  const quick = `import { LithaLoader } from '${PKG}';

const loader = new LithaLoader({ drink: 'cappuccino'${lang === 'en' ? ", lang: 'en'" : ''} });

loader.show();                 ${t({ fr: '// le café commence à couler', en: '// the coffee starts flowing' })}
const data = await fetch('/api/data').then(r => r.json());
await loader.done();           ${t({ fr: '// le verre est plein, la modale se ferme', en: '// the glass is full, the modal closes' })}`;

  const tryModal = async (drink = 'cappuccino') => {
    const loader = new LithaLoader({ drink, lang });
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
            <p className="kicker">{t({ fr: "Nuit de l'Info · Défi Litha Espresso Chartres", en: 'Nuit de l’Info · Litha Espresso Chartres challenge' })}</p>
            <h1>
              <span className="wordmark">LITHA</span> Coffee Loader
            </h1>
            <p className="tagline">{t({ fr: 'Faites couler le café, pas les performances.', en: 'Let the coffee flow, not the performance.' })}</p>
            <p className="lead">
              {t({
                fr: 'Un composant de chargement léger, accessible et personnalisable : une machine Litha Espresso remplit un verre de café pendant que votre application charge.',
                en: 'A lightweight, accessible and customisable loading component: a Litha Espresso machine fills a glass of coffee while your app loads.'
              })}
            </p>
            <div className="cta">
              <Link className="btn" to="/playground">
                {t({ fr: 'Essayer le Playground', en: 'Try the Playground' })}
              </Link>
              <button type="button" className="btn ghost light" onClick={() => tryModal()}>
                ☕ {t({ fr: 'Voir la modale', en: 'See the modal' })}
              </button>
            </div>
            <div className="install-pill">
              <code>
                <span className="muted-ink">$</span> npm install {PKG}
              </code>
              <button type="button" onClick={copyInstall} aria-label={t({ fr: "Copier la commande d'installation", en: 'Copy the install command' })}>
                {copied ? t({ fr: 'Copié ✓', en: 'Copied ✓' }) : t({ fr: 'Copier', en: 'Copy' })}
              </button>
            </div>
          </div>
          <div className="hero-visual">
            <LiveMachine />
          </div>
        </div>
      </section>

      <section className="wrap section" aria-labelledby="how">
        <h2 id="how">{t({ fr: 'Comment ça marche', en: 'How it works' })}</h2>
        <ol className="steps">
          <li>
            <span className="step-n">1</span>
            <h3>{t({ fr: 'Installez', en: 'Install' })}</h3>
            <p>
              <code>npm install {PKG}</code>
              {t({ fr: ', ou une simple balise ', en: ', or a plain ' })}
              <code>&lt;script&gt;</code>
              {t({ fr: ' depuis un CDN.', en: ' tag from a CDN.' })}
            </p>
          </li>
          <li>
            <span className="step-n">2</span>
            <h3>{t({ fr: 'Lancez la machine', en: 'Start the machine' })}</h3>
            <p>
              <code>loader.show()</code>
              {t({ fr: ' ouvre la modale. Donnez une vraie progression avec ', en: ' opens the modal. Pass real progress with ' })}
              <code>setProgress()</code>
              {t({ fr: ' si vous la connaissez.', en: ' when you know it.' })}
            </p>
          </li>
          <li>
            <span className="step-n">3</span>
            <h3>{t({ fr: 'Servez le café', en: 'Serve the coffee' })}</h3>
            <p>
              <code>loader.done()</code>
              {t({ fr: ' finit le verre, annonce « prêt » et ferme la fenêtre. ', en: ' fills the glass, announces “ready” and closes the window. ' })}
              <code>track()</code>
              {t({ fr: ' fait tout en une ligne.', en: ' does it all in one line.' })}
            </p>
          </li>
        </ol>
        <CodeBlock code={quick} title="main.js" />
      </section>

      <section className="wrap section" id="features" aria-labelledby="feat">
        <h2 id="feat">{t({ fr: 'Fonctionnalités', en: 'Features' })}</h2>
        <p className="sub">{t({ fr: 'Tout ce que demande le cahier des charges, et un peu de mousse en plus.', en: 'Everything the brief asks for, with a little extra foam.' })}</p>
        <ul className="features">
          {FEATURES.map(([icon, title, text]) => (
            <li key={title.fr} className="card">
              <span className="f-icon" aria-hidden="true">{icon}</span>
              <h3>{t(title)}</h3>
              <p>{t(text)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section" aria-labelledby="drinks">
        <h2 id="drinks">{t({ fr: 'Cinq boissons au menu', en: 'Five drinks on the menu' })}</h2>
        <p className="sub">{t({ fr: 'Chaque boisson a son verre et ses couches. Cliquez pour la voir préparée.', en: 'Each drink has its own glass and layers. Click to watch it being made.' })}</p>
        <ul className="drinks">
          {DRINKS.map((d) => (
            <li key={d.id}>
              <button type="button" className="drink card" onClick={() => tryModal(d.id)}>
                <span className="d-emoji" aria-hidden="true">{d.emoji}</span>
                <strong>{t(d.label)}</strong>
                <span className="muted">{t(d.desc)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section">
        <div className="cta-band">
          <div>
            <h2>{t({ fr: 'Prêt pour une pause ?', en: 'Ready for a break?' })}</h2>
            <p>{t({ fr: 'Réglez la machine dans le Playground puis copiez le code généré.', en: 'Tune the machine in the Playground, then copy the generated code.' })}</p>
          </div>
          <div className="cta">
            <Link className="btn" to="/playground">
              {t({ fr: 'Ouvrir le Playground', en: 'Open the Playground' })}
            </Link>
            <a className="btn ghost light" href={NPM_URL}>
              {t({ fr: 'Voir sur npm', en: 'View on npm' })}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
