'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';

export type ThemeChoice = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'medibook.theme';

/**
 * Runs inline in <head> before first paint so the right class is on <html> before
 * any content renders (no white flash). Keep in sync with applyTheme below.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var c=localStorage.getItem('${THEME_STORAGE_KEY}');if(c!=='light'&&c!=='dark'&&c!=='system')c='system';var d=c==='dark'||(c==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

type Ctx = { theme: ThemeChoice; resolved: 'light' | 'dark'; setTheme: (next: ThemeChoice) => void };

const ThemeContext = createContext<Ctx>({ theme: 'system', resolved: 'light', setTheme: () => {} });

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

function readChoice(): ThemeChoice {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' || value === 'system' ? value : 'system';
  } catch {
    return 'system';
  }
}

function systemPrefersDark() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function applyTheme(choice: ThemeChoice) {
  const dark = choice === 'dark' || (choice === 'system' && systemPrefersDark());
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  return dark;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) callback();
  };
  media.addEventListener('change', callback);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(callback);
    media.removeEventListener('change', callback);
    window.removeEventListener('storage', onStorage);
  };
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore<ThemeChoice>(subscribe, readChoice, () => 'system');
  const systemDark = useSyncExternalStore(
    subscribe,
    systemPrefersDark,
    () => false,
  );

  // Re-apply whenever the choice changes, the OS preference changes (while on system), or another tab changes it.
  useEffect(() => {
    applyTheme(theme);
  }, [theme, systemDark]);

  const setTheme = useCallback((next: ThemeChoice) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* private mode: the choice still applies for this page view */
    }
    applyTheme(next);
    emit();
  }, []);

  const value = useMemo<Ctx>(
    () => ({ theme, resolved: theme === 'dark' || (theme === 'system' && systemDark) ? 'dark' : 'light', setTheme }),
    [theme, systemDark, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
