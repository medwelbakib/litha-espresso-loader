import { useEffect, useRef } from 'react';
import { useLang } from '../i18n.jsx';
import { LithaLoader } from 'litha-espresso-loader';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Machine en boucle, rendue « inline » dans un cadre (option `inline` de la bibliothèque).
 * Change de boisson à chaque tasse.
 */
export default function LiveMachine({ drinks = ['cappuccino', 'espresso', 'latte', 'lungo', 'chocolate'], height = 470 }) {
  const box = useRef(null);
  const loaderRef = useRef(null);
  const { lang } = useLang();
  const langRef = useRef(lang);
  langRef.current = lang;

  useEffect(() => {
    let stopped = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loader = new LithaLoader({
      inline: true,
      container: box.current,
      soundToggle: false,
      floatingBeans: false,
      autoClose: 1300,
      messageInterval: 2600,
      colors: { backdrop: 'transparent' },
      lang: langRef.current
    });
    loaderRef.current = loader;

    (async () => {
      for (let i = 0; !stopped; i++) {
        loader.update({ drink: drinks[i % drinks.length] });
        loader.show({ progress: 0 });
        for (let p = 0; p <= 100 && !stopped; p += reduce ? 25 : 3) {
          loader.setProgress(p);
          await sleep(reduce ? 900 : 120);
        }
        if (stopped) break;
        await loader.done();
        await new Promise((r) => {
          const off = loader.on('hide', () => (off(), r()));
        });
        await sleep(500);
      }
    })();

    return () => {
      stopped = true;
      loader.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loaderRef.current?.update({ lang });
  }, [lang]);

  return <div className="live-machine" ref={box} style={{ height }} aria-hidden="true" />;
}
