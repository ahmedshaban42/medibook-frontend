'use client';

import Link from 'next/link';
import { ArrowLeft, BadgeCheck, CalendarCheck2, FileText } from 'lucide-react';
import { Brand } from './brand';
import { ThemeSwitcher } from './theme-switcher';
import { LanguageSwitcher } from './language-switcher';
import { useT } from '@/i18n';

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  const t = useT();
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-panel p-10 lg:flex">
        <div className="pointer-events-none absolute -left-24 top-1/3 h-80 w-80 rounded-full bg-brand-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />

        <div className="relative">
          <Brand href="/" className="[&_span:last-child]:text-white" />
        </div>

        <div className="relative max-w-md">
          <h2 className="text-[28px] font-bold leading-tight text-white">{t('Care that keeps its paperwork.')}</h2>
          <p className="mt-3 text-[14px] leading-relaxed text-[#cbd5e1]">{t('One account, one schedule, one place for every prescription. MediBook keeps patients, doctors and clinic staff on the same page.')}</p>
          <ul className="mt-8 space-y-4">
            {[
              [<BadgeCheck key="a" className="h-4 w-4" />, t('Verified patient accounts'), t('Email confirmation with a one-time code.')],
              [<CalendarCheck2 key="b" className="h-4 w-4" />, t('Scheduling that holds'), t('30-minute gaps and a five-a-day limit per doctor.')],
              [<FileText key="c" className="h-4 w-4" />, t('Records you can keep'), t('Every visit ends with a prescription PDF in your inbox.')],
            ].map(([icon, heading, body]) => (
              <li key={String(heading)} className="flex gap-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-brand-200">{icon}</span>
                <div>
                  <p className="text-[13px] font-semibold text-white">{heading}</p>
                  <p className="text-[12px] text-[#94a3b8]">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-[12px] text-[#64748b]">© {new Date().getFullYear()} MediBook</p>
      </aside>

      <main className="flex flex-col bg-page">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Brand className="lg:hidden" />
          <LanguageSwitcher className="ml-auto mr-2" />
          <ThemeSwitcher compact className="mr-3" />
          <Link href="/" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-brand-700">
            <ArrowLeft className="rtl-flip h-3.5 w-3.5" />{t('Back to site')}</Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className={wide ? 'w-full max-w-xl' : 'w-full max-w-md'}>
            <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
            {subtitle ? <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">{subtitle}</p> : null}
            <div className="mt-7">{children}</div>
            {footer ? <div className="mt-6 text-center text-[13px] text-slate-500">{footer}</div> : null}
          </div>
        </div>
      </main>
    </div>
  );
}
