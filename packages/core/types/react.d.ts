import type { LithaLoader, LithaLoaderOptions, LoaderEventDetail } from './index';

export interface CoffeeLoaderProps extends Omit<LithaLoaderOptions, 'onReady' | 'onHide' | 'onError'> {
  open?: boolean;
  /** 0–100, ou null/undefined pour le mode indéterminé. */
  progress?: number | null;
  done?: boolean;
  onReady?: (e: LoaderEventDetail) => void;
  onHide?: (e: LoaderEventDetail) => void;
  onError?: (e: LoaderEventDetail) => void;
}

export declare function useLithaLoader(options?: LithaLoaderOptions): LithaLoader;
export declare function CoffeeLoader(props: CoffeeLoaderProps): null;
export { LithaLoader };
export default CoffeeLoader;
