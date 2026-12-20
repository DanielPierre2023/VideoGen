import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react';

const listeners = new Set<() => void>();

/** Where the site is served from: "/" locally, "/VideoGen/" on GitHub Pages. App paths never include it. */
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');
export const withBase = (to: string) => (to.startsWith('/') ? BASE + to : to);
const appPath = () => {
  const p = location.pathname.startsWith(BASE) ? location.pathname.slice(BASE.length) : location.pathname;
  return p.replace(/\/+$/, '').replace(/\/index\.html$/, '') || '/';
};

export function navigate(to: string, replace = false) {
  const url = withBase(to);
  if (replace) history.replaceState(null, '', url);
  else history.pushState(null, '', url);
  if (!replace) window.scrollTo(0, 0);
  listeners.forEach((l) => l());
}

export function useLocation() {
  const read = () => ({ path: appPath(), search: new URLSearchParams(location.search) });
  const [loc, setLoc] = useState(read);
  useEffect(() => {
    const update = () => setLoc(read());
    listeners.add(update);
    window.addEventListener('popstate', update);
    return () => { listeners.delete(update); window.removeEventListener('popstate', update); };
  }, []);
  return loc;
}

/** Update one query parameter without adding a history entry. */
export function setParam(key: string, value: string | null) {
  const p = new URLSearchParams(location.search);
  if (value === null) p.delete(key); else p.set(key, value);
  const q = p.toString();
  navigate(appPath() + (q ? `?${q}` : ''), true);
}

export function Link({ to, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  return (
    <a href={withBase(to)} {...rest} onClick={(e: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e);
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.button !== 0) return;
      e.preventDefault();
      navigate(to);
    }} />
  );
}
