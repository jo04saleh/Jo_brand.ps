import { demoStore } from './demo';
import { remoteStore } from './remote';
/** NEXT_PUBLIC_DEMO=1 builds a static preview that keeps data in the browser; otherwise the API and database are used. */
export const DEMO = process.env.NEXT_PUBLIC_DEMO === '1';
export const store = DEMO ? demoStore : remoteStore;
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
/** Prefix a public asset path with the deploy base path (GitHub Pages serves from /<repo>/). */
export const asset = (p: string) => (p && p.startsWith('/') && !p.startsWith('//') ? BASE + p : p);
