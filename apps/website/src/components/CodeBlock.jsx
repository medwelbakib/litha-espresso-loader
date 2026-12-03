import { useState } from 'react';
import { useLang } from '../i18n.jsx';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(import|from|export|default|const|let|var|function|return|await|async|new|if|else|for|of|in|true|false|null|undefined|class|extends|try|catch|throw)\b|\b(\d+(?:\.\d+)?)\b|(<\/?[A-Za-z][\w.-]*|\/?>)/g;

/** Coloration syntaxique minimaliste (JS / JSX / HTML / shell), sans dépendance. */
export function highlight(code, lang) {
  if (lang === 'bash') {
    return code
      .split('\n')
      .map((l) => (l.startsWith('#') ? `<span class="tk-c">${esc(l)}</span>` : esc(l)))
      .join('\n');
  }
  let out = '';
  let last = 0;
  code.replace(TOKEN, (m, comment, str, kw, num, tag, idx) => {
    out += esc(code.slice(last, idx));
    const cls = comment ? 'c' : str ? 's' : kw ? 'k' : num ? 'n' : 't';
    out += `<span class="tk-${cls}">${esc(m)}</span>`;
    last = idx + m.length;
    return m;
  });
  return out + esc(code.slice(last));
}

export default function CodeBlock({ code, lang = 'js', title, className = '' }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* presse-papiers indisponible */
    }
  };
  return (
    <div className={`code ${className}`}>
      <div className="code-head">
        <span>{title || lang}</span>
        <button type="button" className="copy" onClick={copy} aria-label={`${t({ fr: 'Copier le code', en: 'Copy code' })} ${title || ''}`.trim()}>
          {copied ? t({ fr: 'Copié ✓', en: 'Copied ✓' }) : t({ fr: 'Copier', en: 'Copy' })}
        </button>
      </div>
      <pre tabIndex={0}>
        <code dangerouslySetInnerHTML={{ __html: highlight(code, lang) }} />
      </pre>
    </div>
  );
}

/** Onglets de code (JS / React / Vue…). */
export function CodeTabs({ tabs, label = 'Code' }) {
  const [active, setActive] = useState(0);
  const onKey = (e) => {
    if (e.key === 'ArrowRight') setActive((a) => (a + 1) % tabs.length);
    if (e.key === 'ArrowLeft') setActive((a) => (a - 1 + tabs.length) % tabs.length);
  };
  const t = tabs[active];
  return (
    <div className="code-tabs">
      <div role="tablist" aria-label={label} className="tabs" onKeyDown={onKey}>
        {tabs.map((tab, i) => (
          <button
            key={tab.title}
            role="tab"
            type="button"
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {tab.title}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        <CodeBlock code={t.code} lang={t.lang} title={t.file || t.title} />
      </div>
    </div>
  );
}
