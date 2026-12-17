import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface RouteState {
  pathname: string;
  search: string;
  hash: string;
}

interface RouterContextValue extends RouteState {
  navigate: (to: string) => void;
  resolveHref: (to: string) => string;
  getSearchParam: (key: string) => string | null;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function getBasePrefix(): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  return base === '/' ? '' : base;
}

function stripBase(pathname: string): string {
  const base = getBasePrefix();
  if (base && (pathname === base || pathname.startsWith(`${base}/`))) {
    const rest = pathname.slice(base.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname || '/';
}

function withBase(pathname: string): string {
  const base = getBasePrefix();
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (!base) return clean;
  if (clean === '/') return `${base}/`;
  return `${base}${clean}`;
}

function parseLocation(): RouteState {
  return {
    pathname: stripBase(window.location.pathname || '/'),
    search: window.location.search || '',
    hash: window.location.hash || '',
  };
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<RouteState>(() => parseLocation());

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const appPathname = stripBase(url.pathname);
    const browserPathname = withBase(appPathname);
    const nextUrl = `${browserPathname}${url.search}${url.hash}`;
    window.history.pushState({}, '', nextUrl);
    const nextState: RouteState = {
      pathname: appPathname,
      search: url.search,
      hash: url.hash,
    };
    setRoute(nextState);

    if (url.hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(url.hash.slice(1));
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const resolveHref = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const appPathname = stripBase(url.pathname);
    return `${withBase(appPathname)}${url.search}${url.hash}`;
  }, []);

  const getSearchParam = useCallback(
    (key: string) => {
      return new URLSearchParams(route.search).get(key);
    },
    [route.search]
  );

  return (
    <RouterContext.Provider value={{ ...route, navigate, resolveHref, getSearchParam }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used within RouterProvider');
  }
  return ctx;
}
