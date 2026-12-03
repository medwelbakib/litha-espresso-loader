import { createContext, useContext, useEffect, useState } from 'react';

const LangContext = createContext({ lang: 'fr', setLang: () => {} });

function initialLang() {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    /* stockage indisponible */
  }
  return typeof navigator !== 'undefined' && navigator.language && !navigator.language.startsWith('fr') ? 'en' : 'fr';
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(initialLang);
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('lang', lang);
    } catch {
      /* ignore */
    }
  }, [lang]);
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

/** Langue courante + `t({ fr, en })` qui choisit la bonne version. */
export function useLang() {
  const { lang, setLang } = useContext(LangContext);
  const t = (obj) => (obj && typeof obj === 'object' && 'fr' in obj ? obj[lang] ?? obj.fr : obj);
  return { lang, setLang, t };
}
