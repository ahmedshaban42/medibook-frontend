import { AR } from './ar';
import { activeLocale, type Locale } from './locale';

export type Vars = Record<string, string | number | null | undefined>;

/**
 * English text is the key, so any string missing from ar.ts falls back to English
 * instead of showing a raw key. `{name}` placeholders are filled from `vars`.
 */
export function translate(key: string, vars?: Vars, locale: Locale = activeLocale()): string {
  const template = locale === 'ar' ? AR[key] || key : key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = vars[name];
    return value === undefined || value === null ? match : String(value);
  });
}
