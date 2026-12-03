import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Playground from './pages/Playground.jsx';
import Docs from './pages/Docs.jsx';
import Install from './pages/Install.jsx';
import Examples from './pages/Examples.jsx';
import NotFound from './pages/NotFound.jsx';
import { NPM_URL, GITHUB_URL, LITHA_URL, EXAMPLE_SITE_URL } from './data/site.js';

const NAV = [
  ['/playground', 'Playground'],
  ['/docs', 'Documentation'],
  ['/installation', 'Installation'],
  ['/exemples', 'Exemples']
];

const TITLES = {
  '/': 'Litha Coffee Loader · Faites couler le café, pas les performances',
  '/playground': 'Playground · Litha Coffee Loader',
  '/docs': 'Documentation · Litha Coffee Loader',
  '/installation': 'Installation · Litha Coffee Loader',
  '/exemples': 'Exemples · Litha Coffee Loader'
};

export default function App() {
  const { pathname, hash } = useLocation();
  const main = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const first = useRef(true);

  // titre, défilement et focus à chaque changement de page (lecteurs d'écran)
  useEffect(() => {
    document.title = TITLES[pathname] || 'Litha Coffee Loader';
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

  return (
    <>
      <a className="skip" href="#main">
        Aller au contenu
      </a>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Link to="/" className="brand" aria-label="Litha Coffee Loader, accueil">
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
            className="menu-btn"
            aria-expanded={menuOpen}
            aria-controls="nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            Menu
          </button>
          <nav id="nav" aria-label="Navigation principale" className={menuOpen ? 'open' : ''}>
            {NAV.map(([to, label]) => (
              <NavLink key={to} to={to}>
                {label}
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
              Projet réalisé pour le défi « Litha Coffee Loading » de la Nuit de l'Info, proposé par Litha Espresso
              Chartres (Le Coudray), spécialiste des solutions café en entreprise. Licence MIT.
            </p>
          </div>
          <div>
            <p className="footer-title">Produit</p>
            <ul>
              <li><Link to="/playground">Playground</Link></li>
              <li><Link to="/docs">Documentation</Link></li>
              <li><Link to="/installation">Installation</Link></li>
              <li><Link to="/exemples">Exemples</Link></li>
            </ul>
          </div>
          <div>
            <p className="footer-title">Liens</p>
            <ul>
              <li><a href={NPM_URL}>Paquet npm</a></li>
              {GITHUB_URL && <li><a href={GITHUB_URL}>Code source GitHub</a></li>}
              <li><a href={EXAMPLE_SITE_URL}>Site d'exemple « Pause Café »</a></li>
              {LITHA_URL && <li><a href={LITHA_URL}>Litha Espresso Chartres</a></li>}
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
