import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Vérifie que le bundle publié (minifié, propriétés internes renommées) fonctionne.
const distEntry = resolve(process.cwd(), 'dist/index.js');
const built = existsSync(distEntry);

describe.runIf(built)('bundle dist/', () => {
  it('cycle complet show → progress → done → hide', async () => {
    // chemin dynamique : le test reste valide (ignoré) tant que dist/ n'est pas construit
    const { LithaLoader } = await import(/* @vite-ignore */ pathToFileURL(distEntry).href);
    const l = new LithaLoader({ reducedMotion: true, autoClose: 0, drink: 'cappuccino' });
    l.show({ progress: 10 });
    expect(l.element.shadowRoot.querySelector('[role="dialog"]')).not.toBeNull();
    l.setProgress(55);
    expect(l.progress).toBe(55);
    await l.done();
    expect(l.state).toBe('ready');
    await new Promise((r) => setTimeout(r, 20));
    expect(l.state).toBe('idle');
    l.destroy();
  });
});
