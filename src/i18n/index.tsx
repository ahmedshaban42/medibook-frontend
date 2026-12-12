'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEFAULT_LOCALE, dirOf, LOCALE_COOKIE, setActiveLocale, type Locale } from './locale';
import { translate, type Vars } from './translate';

type Ctx = {
  locale: Locale;
  dir: 'rtl' | 'ltr';
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: (key: string, vars?: Vars) => string;
};

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ initialLocale, children }: { initialLocale: Locale; children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale ?? DEFAULT_LOCALE);
  const router = useRouter();

  // Formatting helpers and API error text read the locale from the module, so keep it in step before children render.
  setActiveLocale(locale);
  useEffect(() => setActiveLocale(locale), [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      setActiveLocale(next);
      setLocaleState(next);
      try {
        document.cookie = `${LOCALE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
      } catch {
        /* cookies blocked: the choice still applies for this page view */
      }
      const root = document.documentElement;
      root.lang = next;
      root.dir = dirOf(next);
      router.refresh();
    },
    [router],
  );

  const value = useMemo<Ctx>(
    () => ({
      locale,
      dir: dirOf(locale),
      setLocale,
      toggleLocale: () => setLocale(locale === 'ar' ? 'en' : 'ar'),
      t: (key: string, vars?: Vars) => translate(key, vars, locale),
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): Ctx {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used inside <I18nProvider>');
  return context;
}

export function useT() {
  return useI18n().t;
}
