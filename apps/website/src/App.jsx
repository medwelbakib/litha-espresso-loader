import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Playground from './pages/Playground.jsx';
import Docs from './pages/Docs.jsx';
import Install from './pages/Install.jsx';
import Examples from './pages/Examples.jsx';
import NotFound from './pages/NotFound.jsx';
import { useLang } from './i18n.jsx';
import { NPM_URL, GITHUB_URL, LITHA_URL, EXAMPLE_SITE_URL } from './data/site.js';

const NAV = [
  ['/playground', { fr: 'Playground', en: 'Playground' }],
  ['/docs', { fr: 'Documentation', en: 'Docs' }],
  ['/installation', { fr: 'Installation', en: 'Installation' }],
  ['/exemples', { fr: 'Exemples', en: 'Examples' }]
];

const TITLES = {
  '/': { fr: 'Litha Coffee Loader · Faites couler le café, pas les performances', en: 'Litha Coffee Loader · Let the coffee flow, not the performance' },
  '/playground': { fr: 'Playground · Litha Coffee Loader', en: 'Playground · Litha Coffee Loader' },
  '/docs': { fr: 'Documentation · Litha Coffee Loader', en: 'Documentation · Litha Coffee Loader' },
  '/installation': { fr: 'Installation · Litha Coffee Loader', en: 'Installation · Litha Coffee Loader' },
  '/exemples': { fr: 'Exemples · Litha Coffee Loader', en: 'Examples · Litha Coffee Loader' }
};

export default function App() {
  const { pathname, hash } = useLocation();
  const { lang, setLang, t } = useLang();
  const main = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    document.title = t(TITLES[pathname]) || 'Litha Coffee Loader';
  }, [pathname, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  // défilement et focus à chaque changement de page (lecteurs d'écran)
  useEffect(() => {
    setMenuOpen(false);
    if (first.current) {
      first.current = false;
      return;
    }
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
  }, [pathname, hash]);

  const other = lang === 'fr' ? 'en' : 'fr';

  return (
    <>
      <a className="skip" href="#main">
        {t({ fr: 'Aller au contenu', en: 'Skip to content' })}
      </a>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Link to="/" className="brand" aria-label={t({ fr: 'Litha Coffee Loader, accueil', en: 'Litha Coffee Loader, home' })}>
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <rect x="10" y="6" width="44" height="50" rx="8" fill="#4a2c1f" />
              <rect x="18" y="26" width="28" height="26" rx="4" fill="#2a1810" />
              <path d="M24 34h16l-2 16H26z" fill="#fff" fillOpacity=".85" />
              <path d="M25 42h14l-1 8H26z" fill="#c58a4f" />
              <circle cx="32" cy="15" r="4" fill="#e3872d" />
            </svg>
            <span>
              <b>LITHA</b> Coffee Loader
            </span>
          </Link>
          <button
            type="button"
            className="lang-btn"
            onClick={() => setLang(other)}
            aria-label={other === 'en' ? 'Switch to English' : 'Passer en français'}
            lang={other}
          >
            <span aria-hidden="true" className={lang === 'fr' ? 'on' : ''}>FR</span>
            <span aria-hidden="true" className={lang === 'en' ? 'on' : ''}>EN</span>
          </button>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={menuOpen}
            aria-controls="nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            Menu
          </button>
          <nav id="nav" aria-label={t({ fr: 'Navigation principale', en: 'Main navigation' })} className={menuOpen ? 'open' : ''}>
            {NAV.map(([to, label]) => (
              <NavLink key={to} to={to}>
                {t(label)}
              </NavLink>
            ))}
            <a className="nav-npm" href={NPM_URL} target="_blank" rel="noreferrer">
              npm ↗
            </a>
          </nav>
        </div>
      </header>

      <main id="main" ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/playground" element={<Playground />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/installation" element={<Install />} />
          <Route path="/exemples" element={<Examples />} />
          <Route path="/examples" element={<Navigate to="/exemples" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="footer">
        <div className="wrap footer-grid">
          <div>
            <p className="footer-brand">
              <b>LITHA</b> Coffee Loader
            </p>
            <p className="muted">
              {t({
                fr: "Projet réalisé pour le défi « Litha Coffee Loading » de la Nuit de l'Info, proposé par Litha Espresso Chartres (Le Coudray), spécialiste des solutions café en entreprise. Licence MIT.",
                en: 'Built for the “Litha Coffee Loading” challenge of the Nuit de l’Info, set by Litha Espresso Chartres (Le Coudray), a specialist in workplace coffee solutions. MIT licence.'
              })}
            </p>
          </div>
          <div>
            <p className="footer-title">{t({ fr: 'Produit', en: 'Product' })}</p>
            <ul>
              {NAV.map(([to, label]) => (
                <li key={to}>
                  <Link to={to}>{t(label)}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="footer-title">{t({ fr: 'Liens', en: 'Links' })}</p>
            <ul>
              <li><a href={NPM_URL}>{t({ fr: 'Paquet npm', en: 'npm package' })}</a></li>
              {GITHUB_URL && <li><a href={GITHUB_URL}>{t({ fr: 'Code source GitHub', en: 'GitHub source code' })}</a></li>}
              <li><a href={EXAMPLE_SITE_URL}>{t({ fr: "Site d'exemple « Pause Café »", en: '“Pause Café” example site' })}</a></li>
              {LITHA_URL && <li><a href={LITHA_URL}>Litha Espresso Chartres</a></li>}
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
