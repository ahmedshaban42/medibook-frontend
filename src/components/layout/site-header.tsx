'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/format';
import { useAuth } from '@/lib/auth';
import { ROLE_HOME } from '@/lib/session';
import { Brand } from './brand';
import { ThemeSwitcher } from './theme-switcher';
import { LanguageSwitcher } from './language-switcher';
import { useT } from '@/i18n';

const links = [
  { href: '/doctors', label: 'Find a doctor' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#roles', label: 'For clinics' },
];

export function SiteHeader() {
  const t = useT();
  const pathname = usePathname();
  const { session, ready } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-surface/85 backdrop-blur">
      <div className="shell flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Brand />
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-ink',
                  pathname === link.href && 'text-ink',
                )}
              >
                {t(link.label)}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <LanguageSwitcher />
          <ThemeSwitcher compact />
          {ready && session ? (
            <Link href={ROLE_HOME[session.role]} className="btn-primary btn-sm">{t('Go to dashboard')}</Link>
          ) : (
            <>
              <Link href="/login" className="btn-ghost btn-sm">{t('Sign in')}</Link>
              <Link href="/register" className="btn-primary btn-sm">{t('Create account')}</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label={t('Toggle navigation')}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-slate-200 bg-surface md:hidden">
          <div className="shell flex flex-col gap-1 py-3">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="nav-link">
                {t(link.label)}
              </Link>
            ))}
            <LanguageSwitcher className="mt-2 w-full" />
            <ThemeSwitcher className="mt-2 w-full" />
            <div className="mt-2 flex gap-2">
              {ready && session ? (
                <Link href={ROLE_HOME[session.role]} className="btn-primary w-full">{t('Go to dashboard')}</Link>
              ) : (
                <>
                  <Link href="/login" className="btn-secondary flex-1">{t('Sign in')}</Link>
                  <Link href="/register" className="btn-primary flex-1">{t('Sign up')}</Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
