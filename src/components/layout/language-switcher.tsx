'use client';

import { cn } from '@/lib/format';
import { useI18n } from '@/i18n';

/** English / Arabic toggle. Writes the locale cookie and flips <html lang dir> straight away. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t('Language')}
      className={cn('inline-flex items-center gap-0.5 rounded-xl bg-slate-100 p-0.5 ring-1 ring-slate-200/70', className)}
    >
      <button
        type="button"
        lang="en"
        aria-pressed={locale === 'en'}
        title={t('English')}
        onClick={() => setLocale('en')}
        className={cn(
          'inline-flex h-7 min-w-[34px] items-center justify-center rounded-[10px] px-1.5 text-[12px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50',
          locale === 'en' ? 'bg-surface text-brand-700 shadow-sm ring-1 ring-slate-200/80' : 'text-slate-500 hover:text-ink',
        )}
      >
        EN
      </button>
      <button
        type="button"
        lang="ar"
        aria-pressed={locale === 'ar'}
        title={t('Arabic')}
        onClick={() => setLocale('ar')}
        className={cn(
          'inline-flex h-7 min-w-[34px] items-center justify-center rounded-[10px] px-1.5 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50',
          locale === 'ar' ? 'bg-surface text-brand-700 shadow-sm ring-1 ring-slate-200/80' : 'text-slate-500 hover:text-ink',
        )}
      >
        ع
      </button>
    </div>
  );
}
