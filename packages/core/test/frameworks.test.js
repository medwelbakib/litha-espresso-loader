import { describe, it, expect, afterEach } from 'vitest';
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { createApp, h, nextTick, ref } from 'vue';
import { CoffeeLoader as ReactCoffeeLoader, useLithaLoader } from '../src/react.js';
import { CoffeeLoader as VueCoffeeLoader } from '../src/vue.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const dialog = () => document.querySelector('[data-litha-loader]')?.shadowRoot.querySelector('[role="dialog"]');
const bar = () => document.querySelector('[data-litha-loader]')?.shadowRoot.querySelector('[role="progressbar"]');

afterEach(() => {
  document.body.innerHTML = '';
});

describe('React', () => {
  it('<CoffeeLoader> suit les props open / progress / done', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const props = { reducedMotion: true, autoClose: 0, drink: 'latte' };

    await act(async () => root.render(createElement(ReactCoffeeLoader, { ...props, open: false })));
    expect(dialog()).toBeFalsy();

    await act(async () => root.render(createElement(ReactCoffeeLoader, { ...props, open: true, progress: 40 })));
    expect(dialog()).toBeTruthy();
    await act(() => wait(30));
    expect(bar().getAttribute('aria-valuenow')).toBe('40');

    let hidden = false;
    await act(async () =>
      root.render(createElement(ReactCoffeeLoader, { ...props, open: true, progress: 40, done: true, onHide: () => (hidden = true) }))
    );
    await act(() => wait(40));
    expect(hidden).toBe(true);

    await act(async () => root.unmount());
    expect(document.querySelector('[data-litha-loader]')).toBeNull();
  });

  it('useLithaLoader renvoie une instance stable', async () => {
    const instances = [];
    function Comp({ n }) {
      instances.push(useLithaLoader({ reducedMotion: true }));
      return createElement('span', null, n);
    }
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => root.render(createElement(Comp, { n: 1 })));
    await act(async () => root.render(createElement(Comp, { n: 2 })));
    expect(instances.length).toBeGreaterThanOrEqual(2);
    expect(new Set(instances).size).toBe(1);
    await act(async () => root.unmount());
  });
});

describe('Vue', () => {
  it('<CoffeeLoader> suit les props et émet ready / hide', async () => {
    const open = ref(false);
    const progress = ref(null);
    const done = ref(false);
    const events = [];
    const app = createApp({
      render: () =>
        h(VueCoffeeLoader, {
          open: open.value,
          progress: progress.value,
          done: done.value,
          drink: 'cappuccino',
          options: { reducedMotion: true, autoClose: 0 },
          onReady: () => events.push('ready'),
          onHide: () => events.push('hide')
        })
    });
    const el = document.createElement('div');
    document.body.appendChild(el);
    app.mount(el);

    expect(dialog()).toBeFalsy();
    open.value = true;
    progress.value = 25;
    await nextTick();
    await wait(30);
    expect(dialog()).toBeTruthy();
    expect(bar().getAttribute('aria-valuenow')).toBe('25');

    done.value = true;
    await nextTick();
    await wait(40);
    expect(events).toEqual(['ready', 'hide']);

    app.unmount();
    expect(document.querySelector('[data-litha-loader]')).toBeNull();
  });
});
