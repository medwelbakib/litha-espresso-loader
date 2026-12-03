import { defineComponent, onBeforeUnmount, onMounted, watch } from 'vue';
import { LithaLoader } from './loader.js';

/**
 * Composable : instance de LithaLoader détruite avec le composant.
 *
 *   const loader = useLithaLoader({ drink: 'lungo' });
 *   await loader.track(api.get('/users'));
 */
export function useLithaLoader(options = {}) {
  const loader = new LithaLoader(options);
  onBeforeUnmount(() => loader.destroy());
  return loader;
}

/**
 * Composant déclaratif :
 *
 *   <CoffeeLoader :open="loading" :progress="pct" drink="cappuccino" :done="finished" @hide="..." />
 */
export const CoffeeLoader = defineComponent({
  name: 'CoffeeLoader',
  props: {
    open: { type: Boolean, default: false },
    progress: { type: Number, default: null },
    done: { type: Boolean, default: false },
    drink: { type: [String, Object], default: 'espresso' },
    options: { type: Object, default: () => ({}) }
  },
  emits: ['show', 'progress', 'ready', 'error', 'hide'],
  setup(props, { emit }) {
    const loader = useLithaLoader({ ...props.options, drink: props.drink });
    ['show', 'progress', 'ready', 'error', 'hide'].forEach((n) => loader.on(n, (e) => emit(n, e)));

    const sync = () => {
      if (props.open) loader.show(props.progress == null ? {} : { progress: props.progress });
      else loader.hide();
    };
    onMounted(sync);
    watch(() => props.open, sync);
    watch(
      () => props.progress,
      (p) => {
        if (!props.open) return;
        if (p == null) loader.setIndeterminate();
        else loader.setProgress(p);
      }
    );
    watch(
      () => props.done,
      (d) => d && props.open && loader.done()
    );
    watch(
      () => props.drink,
      (d) => loader.setDrink(d)
    );
    watch(
      () => props.options,
      (o) => loader.update(o),
      { deep: true }
    );
    return () => null;
  }
});

/** Plugin : app.use(LithaLoaderPlugin) -> composant global + this.$coffee */
export const LithaLoaderPlugin = {
  install(app, options = {}) {
    app.component('CoffeeLoader', CoffeeLoader);
    app.config.globalProperties.$coffee = new LithaLoader(options);
  }
};

export { LithaLoader };
export default CoffeeLoader;
