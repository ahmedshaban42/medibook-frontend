export type Locale = 'en' | 'ar';

/** Read by the root layout on the server and written by the switcher on the client. */
export const LOCALE_COOKIE = 'medibook.lang';
export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(value: unknown): value is Locale {
  return value === 'ar' || value === 'en';
}

export function dirOf(locale: Locale): 'rtl' | 'ltr' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

/**
 * The active locale for non-React helpers (date formatting, API error text).
 * Set by <I18nProvider> on every render and by the root layout on the server.
 */
let active: Locale = DEFAULT_LOCALE;

export function setActiveLocale(locale: Locale) {
  active = locale;
}

export function activeLocale(): Locale {
  return active;
}

/** BCP-47 tag for Intl: Arabic keeps Latin digits, which is what Egyptian readers expect next to Latin numbers. */
export function intlLocale(): string {
  return active === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
}
