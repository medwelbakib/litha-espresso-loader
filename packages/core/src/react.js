import { useEffect, useRef } from 'react';
import { LithaLoader } from './loader.js';

/**
 * Hook : renvoie une instance stable de LithaLoader, détruite au démontage.
 *
 *   const loader = useLithaLoader({ drink: 'cappuccino' });
 *   loader.track(fetchUsers());
 */
export function useLithaLoader(options = {}) {
  const ref = useRef(null);
  if (ref.current === null) ref.current = new LithaLoader(options);
  const key = JSON.stringify(serializable(options));
  useEffect(() => {
    ref.current.update(options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => () => ref.current && ref.current.destroy(), []);
  return ref.current;
}

/**
 * Composant déclaratif. Ne rend rien dans l'arbre React : la modale est montée dans document.body.
 *
 *   <CoffeeLoader open={loading} progress={pct} drink="latte" done={finished} onHide={...} />
 */
export function CoffeeLoader({ open = false, progress = null, done = false, onReady, onHide, onError, ...options }) {
  const loader = useLithaLoader(options);
  const handlers = useRef({});
  handlers.current = { onReady, onHide, onError };

  useEffect(() => {
    const offs = [
      loader.on('ready', (e) => handlers.current.onReady && handlers.current.onReady(e)),
      loader.on('hide', (e) => handlers.current.onHide && handlers.current.onHide(e)),
      loader.on('error', (e) => handlers.current.onError && handlers.current.onError(e))
    ];
    return () => offs.forEach((off) => off());
  }, [loader]);

  useEffect(() => {
    if (open) loader.show(progress == null ? {} : { progress });
    else loader.hide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, loader]);

  useEffect(() => {
    if (!open) return;
    if (progress == null) loader.setIndeterminate();
    else loader.setProgress(progress);
  }, [progress, open, loader]);

  useEffect(() => {
    if (open && done) loader.done();
  }, [done, open, loader]);

  return null;
}

function serializable(o) {
  const out = {};
  for (const k in o) if (typeof o[k] !== 'function' && k !== 'container') out[k] = o[k];
  return out;
}

export { LithaLoader };
export default CoffeeLoader;
