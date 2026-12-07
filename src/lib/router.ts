import { useSyncExternalStore } from 'react';
const sub = (cb: () => void) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb); };
const get = () => window.location.hash.replace(/^#\/?/, '').split('?')[0] || '';
export const useRoute = () => useSyncExternalStore(sub, get, () => '');
export const go = (path: string) => { window.location.hash = path ? `${path}` : ''; };
/** Tham số sau dấu ? trong hash (#hop-dong?hd=tron-goi) */
export const hashParam = (k: string) => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get(k);
