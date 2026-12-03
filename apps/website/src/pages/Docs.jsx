import { Link } from 'react-router-dom';
import CodeBlock from '../components/CodeBlock.jsx';
import { useLang } from '../i18n.jsx';
import { PKG } from '../data/site.js';

const SECTIONS = [
  ['demarrage', { fr: 'Démarrage rapide', en: 'Quick start' }],
  ['modes', { fr: 'Modes de chargement', en: 'Loading modes' }],
  ['api', { fr: 'Méthodes', en: 'Methods' }],
  ['proprietes', { fr: 'Propriétés', en: 'Properties' }],
  ['options', { fr: 'Options', en: 'Options' }],
  ['evenements', { fr: 'Événements', en: 'Events' }],
  ['boissons', { fr: 'Boissons', en: 'Drinks' }],
  ['theme', { fr: 'Couleurs et thème', en: 'Colours and theme' }],
  ['web-component', { fr: 'Web Component', en: 'Web Component' }],
  ['accessibilite', { fr: 'Accessibilité', en: 'Accessibility' }],
  ['performances', { fr: 'Performances', en: 'Performance' }]
];

const METHODS = [
  ['show({ progress? })', 'this', { fr: 'Ouvre le loader. Sans progress : mode indéterminé.', en: 'Opens the loader. Without progress: indeterminate mode.' }],
  ['setProgress(value)', 'this', { fr: 'Progression réelle de 0 à 100. Ouvre le loader s’il est fermé.', en: 'Real progress from 0 to 100. Opens the loader if closed.' }],
  ['setIndeterminate()', 'this', { fr: 'Repasse en mode indéterminé à partir du niveau actuel.', en: 'Goes back to indeterminate mode from the current level.' }],
  ['done(message?)', 'Promise<void>', { fr: 'Finit de remplir le verre puis affiche « prêt ». Résolue quand le café est prêt.', en: 'Finishes filling the glass, then shows “ready”. Resolves when the coffee is ready.' }],
  ['fail(message?)', 'this', { fr: 'État d’erreur : écoulement arrêté, la modale devient fermable.', en: 'Error state: the flow stops and the modal becomes closable.' }],
  ['hide()', 'Promise<void>', { fr: 'Ferme immédiatement (résolue à la fin du fondu).', en: 'Closes immediately (resolves when the fade ends).' }],
  ['track(promise | fn, { hideOnError? })', 'Promise<T>', { fr: 'show() → attend → done() ou fail(). Renvoie le résultat.', en: 'show() → wait → done() or fail(). Returns the result.' }],
  ['fetch(url, init?)', 'Promise<Response>', { fr: 'fetch() avec progression réelle lue dans le flux (Content-Length).', en: 'fetch() with real progress read from the stream (Content-Length).' }],
  ['setMessage(text)', 'this', { fr: 'Remplace le message en cours.', en: 'Replaces the current message.' }],
  ['setDrink(drink)', 'this', { fr: 'Change de boisson, même pendant le remplissage.', en: 'Changes the drink, even while filling.' }],
  ['setSound(on)', 'this', { fr: 'Active ou coupe le son.', en: 'Turns sound on or off.' }],
  ['update(options)', 'this', { fr: 'Met à jour n’importe quelle option à chaud.', en: 'Updates any option on the fly.' }],
  ['on(event, fn) / off(event, fn)', '() => void', { fr: 'Abonnement aux événements ; on() renvoie la fonction de désabonnement.', en: 'Event subscription; on() returns the unsubscribe function.' }],
  ['destroy()', 'void', { fr: 'Supprime DOM, timers, écouteurs et contexte audio.', en: 'Removes DOM, timers, listeners and audio context.' }]
];

const OPTIONS = [
  ['drink', "'espresso'", { fr: "'espresso' | 'lungo' | 'cappuccino' | 'latte' | 'chocolate' | objet boisson", en: "'espresso' | 'lungo' | 'cappuccino' | 'latte' | 'chocolate' | drink object" }],
  ['lang', "'fr'", { fr: "'fr' | 'en' : textes et messages par défaut", en: "'fr' | 'en': default texts and messages" }],
  ['title', 'null', { fr: 'Titre pendant le chargement (généré sinon)', en: 'Title while loading (generated otherwise)' }],
  ['readyTitle', 'null', { fr: 'Titre quand le café est prêt', en: 'Title when the coffee is ready' }],
  ['messages', 'null', { fr: 'Tableau de messages rotatifs ; false = aucun ; null = humour par défaut', en: 'Array of rotating messages; false = none; null = default jokes' }],
  ['messageInterval', '3500', { fr: 'Durée d’affichage de chaque message (ms)', en: 'How long each message is shown (ms)' }],
  ['colors', '{}', { fr: 'Couleurs : primary, primaryDark, accent, coffee, crema, milk, foam, chocolate, bean, steam, surface, text, muted, backdrop, font', en: 'Colours: primary, primaryDark, accent, coffee, crema, milk, foam, chocolate, bean, steam, surface, text, muted, backdrop, font' }],
  ['theme', "'auto'", { fr: "'auto' | 'light' | 'dark'", en: "'auto' | 'light' | 'dark'" }],
  ['sound', 'false', { fr: 'Son actif au départ', en: 'Sound on at start' }],
  ['soundToggle', 'true', { fr: 'Affiche le bouton son', en: 'Shows the sound button' }],
  ['autoClose', '1500', { fr: 'Fermeture N ms après « prêt » ; false = attendre le bouton « Déguster »', en: 'Closes N ms after “ready”; false = wait for the “Enjoy” button' }],
  ['dismissible', 'false', { fr: 'Échap et bouton fermer disponibles pendant le chargement', en: 'Escape and close button available while loading' }],
  ['delay', '0', { fr: 'N’affiche rien si le chargement finit avant N ms (anti-flash)', en: 'Shows nothing if loading ends within N ms (no flash)' }],
  ['indeterminateDuration', '6000', { fr: 'Vitesse du remplissage indéterminé (constante de temps, ms)', en: 'Indeterminate fill speed (time constant, ms)' }],
  ['reducedMotion', "'auto'", { fr: "'auto' (suit le système) | true | false", en: "'auto' (follows the system) | true | false" }],
  ['showEta', 'true', { fr: 'Temps restant estimé (« ≈ 4 s ») d’après la vitesse réelle', en: 'Estimated time left (“≈ 4 s”) from the real speed' }],
  ['notifyTitle', 'true', { fr: 'Onglet en arrière-plan : titre « ☕ … prêt ! » et fermeture au retour', en: 'Background tab: “☕ … ready!” tab title, closes when the user comes back' }],
  ['haptics', 'false', { fr: 'Petite vibration (mobile) quand le café est prêt', en: 'Short vibration (mobile) when the coffee is ready' }],
  ['floatingBeans', 'true', { fr: 'Grains de café flottants en arrière-plan', en: 'Floating coffee beans in the background' }],
  ['lockScroll', 'true', { fr: 'Bloque le défilement de la page', en: 'Locks page scrolling' }],
  ['inline', 'false', { fr: 'Rendu non modal dans container (aperçus, cartes)', en: 'Non-modal rendering inside container (previews, cards)' }],
  ['container', 'document.body', { fr: 'Élément parent', en: 'Parent element' }],
  ['zIndex', '2147483000', { fr: 'Niveau d’empilement de la modale', en: 'Modal stacking level' }],
  ['onShow, onProgress, onReady, onError, onHide', '—', { fr: 'Raccourcis vers les événements', en: 'Shortcuts to the events' }]
];

const EVENTS = [
  ['show', { fr: 'La modale apparaît (après l’éventuel delay).', en: 'The modal appears (after any delay).' }],
  ['progress', { fr: 'Nouvelle progression : { progress }.', en: 'New progress: { progress }.' }],
  ['ready', { fr: 'Le verre est plein, le café est prêt.', en: 'The glass is full, the coffee is ready.' }],
  ['error', { fr: 'fail() a été appelé : { message }.', en: 'fail() was called: { message }.' }],
  ['hide', { fr: 'La modale a disparu (focus rendu à la page).', en: 'The modal is gone (focus returned to the page).' }]
];

export default function Docs() {
  const { lang, t } = useLang();
  const en = lang === 'en';

  return (
    <div className="wrap docs">
      <aside className="docs-nav" aria-label={t({ fr: 'Sommaire de la documentation', en: 'Documentation contents' })}>
        <p className="footer-title">{t({ fr: 'Sommaire', en: 'Contents' })}</p>
        <ol>
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`}>{t(label)}</a>
            </li>
          ))}
        </ol>
      </aside>

      <article className="docs-body">
        <header className="page-head compact">
          <p className="kicker">Documentation</p>
          <h1>{t({ fr: 'Guide du barista développeur', en: 'The developer barista’s guide' })}</h1>
          <p className="lead">
            {t({ fr: 'Tout sur ', en: 'Everything about ' })}
            <code>{PKG}</code>
            {t({
              fr: " : API, options, événements, accessibilité. Pour l'installation dans chaque framework, voir ",
              en: ': API, options, events, accessibility. For setup in each framework, see '
            })}
            <Link to="/installation">Installation</Link>.
          </p>
        </header>

        <section id="demarrage">
          <h2>{t(SECTIONS[0][1])}</h2>
          <CodeBlock lang="bash" title={t({ fr: 'Terminal', en: 'Terminal' })} code={`npm install ${PKG}`} />
          <CodeBlock
            title="main.js"
            code={`import { LithaLoader } from '${PKG}';

const loader = new LithaLoader({ drink: 'cappuccino'${en ? ", lang: 'en'" : ''} });

loader.show();
await ${en ? 'loadMyData' : 'chargerMesDonnees'}();
await loader.done();`}
          />
          <p>
            {t({
              fr: 'Un seul objet LithaLoader peut être réutilisé autant de fois que nécessaire : le DOM est créé à la première ouverture puis recyclé.',
              en: 'A single LithaLoader object can be reused as often as needed: the DOM is created on first open, then recycled.'
            })}
          </p>
        </section>

        <section id="modes">
          <h2>{t(SECTIONS[1][1])}</h2>
          <h3>{t({ fr: 'Durée indéterminée', en: 'Unknown duration' })}</h3>
          <p>
            {t({
              fr: 'Le verre se remplit selon une courbe qui ralentit et plafonne à 90 % : il ne déborde jamais, même si le chargement dure. done() termine le remplissage.',
              en: 'The glass fills along a curve that slows down and caps at 90 %: it never overflows, however long loading takes. done() finishes the fill.'
            })}
          </p>
          <h3>{t({ fr: 'Progression réelle', en: 'Real progress' })}</h3>
          <CodeBlock
            title="upload.js"
            code={`const loader = new LithaLoader({ drink: 'lungo' });
loader.show({ progress: 0 });

xhr.upload.onprogress = (e) => loader.setProgress((e.loaded / e.total) * 100);
xhr.onload = () => loader.done();
xhr.onerror = () => loader.fail('${t({ fr: 'Envoi impossible', en: 'Upload failed' })}');`}
          />
          <h3>{t({ fr: 'En une ligne', en: 'In one line' })}</h3>
          <CodeBlock
            title="track.js"
            code={`${t({ fr: '// promesse : show → done (ou fail si elle échoue)', en: '// promise: show → done (or fail if it rejects)' })}
const users = await loader.track(fetch('/api/users').then(r => r.json()));

${t({ fr: '// téléchargement avec progression réelle', en: '// download with real progress' })}
const res = await loader.fetch('/exports/${en ? 'report' : 'rapport'}.pdf');

${t({ fr: '// sans instance', en: '// without an instance' })}
import { brew } from '${PKG}';
await brew(${en ? 'save' : 'sauvegarder'}(), { drink: 'espresso', delay: 300 });`}
          />
          <h3>{t({ fr: 'Mode automatique (zéro code)', en: 'Automatic mode (zero code)' })}</h3>
          <p>
            {t({
              fr: 'Une seule ligne au démarrage : chaque fetch() qui dure plus de 300 ms fait couler un café, servi quand toutes les requêtes sont finies.',
              en: 'One line at startup: every fetch() slower than 300 ms brews a coffee, served once all requests are finished.'
            })}
          </p>
          <CodeBlock
            title="main.js"
            code={`const stop = LithaLoader.watchFetch({
  drink: 'lungo',
  filter: (url) => url.includes('/api/') ${t({ fr: '// optionnel', en: '// optional' })}
});
${t({ fr: '// stop() rend le fetch d’origine', en: '// stop() restores the original fetch' })}`}
          />
        </section>

        <section id="api">
          <h2>{t(SECTIONS[2][1])}</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t({ fr: 'Méthode', en: 'Method' })}</th>
                  <th scope="col">{t({ fr: 'Retour', en: 'Returns' })}</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                {METHODS.map(([m, r, d]) => (
                  <tr key={m}><td><code>{m}</code></td><td><code>{r}</code></td><td>{t(d)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="proprietes">
          <h2>{t(SECTIONS[3][1])}</h2>
          <ul className="plain">
            <li><code>state</code> : <code>'idle' | 'pending' | 'loading' | 'finishing' | 'ready' | 'error'</code></li>
            <li><code>progress</code> : {t({ fr: '0 à 100, ou null en mode indéterminé', en: '0 to 100, or null in indeterminate mode' })}</li>
            <li><code>eta</code> : {t({ fr: 'secondes restantes estimées (progression réelle), ou null', en: 'estimated seconds left (real progress), or null' })}</li>
            <li><code>isVisible</code> : {t({ fr: 'la modale est-elle affichée', en: 'whether the modal is shown' })}</li>
            <li><code>element</code> : {t({ fr: 'élément hôte (avec son Shadow DOM)', en: 'host element (with its Shadow DOM)' })}</li>
          </ul>
        </section>

        <section id="options">
          <h2>{t(SECTIONS[4][1])}</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Option</th>
                  <th scope="col">{t({ fr: 'Défaut', en: 'Default' })}</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                {OPTIONS.map(([o, d, desc]) => (
                  <tr key={o}><td><code>{o}</code></td><td><code>{d}</code></td><td>{t(desc)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="evenements">
          <h2>{t(SECTIONS[5][1])}</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t({ fr: 'Événement', en: 'Event' })}</th>
                  <th scope="col">{t({ fr: 'Quand', en: 'When' })}</th>
                </tr>
              </thead>
              <tbody>
                {EVENTS.map(([e, d]) => (
                  <tr key={e}><td><code>{e}</code></td><td>{t(d)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <CodeBlock
            title="events.js"
            code={`const off = loader.on('ready', () => console.log('☕ ${t({ fr: 'prêt', en: 'ready' })}'));
loader.on('hide', () => router.push('/dashboard'));
off(); ${t({ fr: '// désabonnement', en: '// unsubscribe' })}`}
          />
        </section>

        <section id="boissons">
          <h2>{t(SECTIONS[6][1])}</h2>
          <p>
            {t({
              fr: 'Cinq boissons intégrées : espresso (petit verre + crema), lungo, cappuccino (café, lait, mousse), latte (lait, café, mousse) et chocolate. Le filet qui coule prend la couleur de la couche en cours. Vous pouvez aussi créer la vôtre :',
              en: 'Five built-in drinks: espresso (small glass + crema), lungo, cappuccino (coffee, milk, foam), latte (milk, coffee, foam) and chocolate. The pouring stream takes the colour of the current layer. You can also create your own:'
            })}
          </p>
          <CodeBlock
            title="matcha.js"
            code={`loader.setDrink({
  name: '${t({ fr: 'thé matcha', en: 'matcha tea' })}',
  glass: 'tall',                      // 'short' | 'tall'
  crema: false,
  layers: [
    { color: '#7fb446', portion: 0.8 }, ${t({ fr: '// couleur CSS…', en: '// CSS colour…' })}
    { color: 'foam', portion: 0.2 }     ${t({ fr: '// …ou couleur du thème', en: '// …or theme colour' })}
  ]
});`}
          />
        </section>

        <section id="theme">
          <h2>{t(SECTIONS[7][1])}</h2>
          <p>
            {t({
              fr: 'Les couleurs sont des variables CSS appliquées dans un Shadow DOM : vos styles ne perturbent pas le loader, et inversement. Le thème sombre suit prefers-color-scheme sauf si theme est forcé.',
              en: 'Colours are CSS variables applied inside a Shadow DOM: your styles don’t affect the loader, and vice versa. The dark theme follows prefers-color-scheme unless theme is forced.'
            })}
          </p>
          <CodeBlock
            title="theme.js"
            code={`new LithaLoader({
  colors: {
    primary: '#1f2a44', primaryDark: '#111827', accent: '#7dd3fc',
    surface: '#ffffff', text: '#0f172a', font: '"Inter", sans-serif'
  },
  theme: 'light'
});`}
          />
          <p>
            {t({ fr: 'Les parties exposées se stylent avec ', en: 'Exposed parts can be styled with ' })}
            <code>::part()</code> : <code>overlay</code>, <code>card</code>, <code>title</code>, <code>progress</code>,{' '}
            <code>message</code>, <code>enjoy-button</code>, <code>sound-button</code>, <code>close-button</code>.
          </p>
          <CodeBlock lang="css" title="styles.css" code={`[data-litha-loader]::part(card) {\n  border-radius: 8px;\n}`} />
        </section>

        <section id="web-component">
          <h2>{t(SECTIONS[8][1])}</h2>
          <CodeBlock
            lang="html"
            title="index.html"
            code={`<script type="module">import '${PKG}/element';</script>

<litha-loader open drink="lungo" progress="40" lang="${lang}" auto-close="1500"></litha-loader>`}
          />
          <p>
            {t({ fr: 'Attributs : ', en: 'Attributes: ' })}
            <code>open</code>, <code>progress</code> ({t({ fr: 'absent = indéterminé', en: 'absent = indeterminate' })}), <code>done</code>,{' '}
            <code>drink</code>, <code>lang</code>, <code>title</code>, <code>theme</code>, <code>auto-close</code>, <code>dismissible</code>.{' '}
            {t({ fr: 'Événements DOM : ', en: 'DOM events: ' })}
            <code>litha-show</code>, <code>litha-progress</code>, <code>litha-ready</code>, <code>litha-error</code>, <code>litha-hide</code>.{' '}
            {t({ fr: 'La propriété JS options accepte le reste (couleurs, messages…).', en: 'The JS options property takes the rest (colours, messages…).' })}
          </p>
        </section>

        <section id="accessibilite">
          <h2>{t(SECTIONS[9][1])}</h2>
          <ul className="plain">
            <li>{t({ fr: 'role="dialog", aria-modal, titre et message reliés par aria-labelledby / aria-describedby.', en: 'role="dialog", aria-modal, title and message linked with aria-labelledby / aria-describedby.' })}</li>
            <li>{t({ fr: 'role="progressbar" avec aria-valuenow en mode réel, aria-valuetext en mode indéterminé, aria-busy pendant le chargement.', en: 'role="progressbar" with aria-valuenow in real mode, aria-valuetext in indeterminate mode, aria-busy while loading.' })}</li>
            <li>{t({ fr: 'Région role="status" qui annonce le début et la fin, sans réciter chaque message drôle.', en: 'A role="status" region announces start and end, without reading out every joke.' })}</li>
            <li>{t({ fr: "Focus placé dans la modale, piégé (Tab / Maj + Tab), puis rendu à l'élément d'origine.", en: 'Focus moves into the modal, is trapped (Tab / Shift + Tab), then returned to the original element.' })}</li>
            <li>{t({ fr: "Échap ferme quand c'est prêt (ou toujours avec dismissible).", en: 'Escape closes once ready (or always with dismissible).' })}</li>
            <li>{t({ fr: 'prefers-reduced-motion : aucune animation, le verre suit directement la progression.', en: 'prefers-reduced-motion: no animation, the glass follows progress directly.' })}</li>
            <li>{t({ fr: 'Support forced-colors (contraste élevé Windows) et thème sombre.', en: 'Supports forced-colors (Windows high contrast) and dark theme.' })}</li>
          </ul>
        </section>

        <section id="performances">
          <h2>{t(SECTIONS[10][1])}</h2>
          <ul className="plain">
            <li>{t({ fr: '≈ 11 ko gzip, zéro dépendance ; SVG inline, aucun fichier image ni audio.', en: '≈ 11 kB gzipped, zero dependencies; inline SVG, no image or audio files.' })}</li>
            <li>{t({ fr: 'requestAnimationFrame uniquement pendant le remplissage, arrêté dès que le verre est immobile.', en: 'requestAnimationFrame only while filling, stopped as soon as the glass is still.' })}</li>
            <li>{t({ fr: "Le DOM n'est modifié que si une valeur change ; animations décoratives en CSS.", en: 'The DOM is only touched when a value changes; decorative animations are pure CSS.' })}</li>
            <li>{t({ fr: "L'AudioContext n'est créé que si le son est activé.", en: 'The AudioContext is only created when sound is enabled.' })}</li>
            <li>{t({ fr: "Option delay : les chargements très courts n'affichent rien.", en: 'delay option: very short loads show nothing.' })}</li>
          </ul>
        </section>
      </article>
    </div>
  );
}
