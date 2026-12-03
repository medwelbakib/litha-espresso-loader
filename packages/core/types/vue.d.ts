import type { DefineComponent, Plugin } from 'vue';
import type { LithaLoader, LithaLoaderOptions, DrinkName, CustomDrink } from './index';

export declare function useLithaLoader(options?: LithaLoaderOptions): LithaLoader;
export declare const CoffeeLoader: DefineComponent<{
  open?: boolean;
  progress?: number | null;
  done?: boolean;
  drink?: DrinkName | CustomDrink;
  options?: LithaLoaderOptions;
}>;
export declare const LithaLoaderPlugin: Plugin;
export { LithaLoader };
export default CoffeeLoader;
