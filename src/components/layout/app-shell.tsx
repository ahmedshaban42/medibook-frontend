'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  CalendarDays,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/format';
import { useAuth } from '@/lib/auth';
import { ROLE_LABEL } from '@/lib/session';
import type { Role } from '@/lib/types';
import { Brand } from './brand';
import { ThemeSwitcher } from './theme-switcher';
import { LanguageSwitcher } from './language-switcher';
import { useT } from '@/i18n';

const NAV: Record<Role, Array<{ href: string; label: string; icon: ReactNode; exact?: boolean }>> = {
  patient: [
    { href: '/app', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, exact: true },
    { href: '/app/doctors', label: 'Find a doctor', icon: <Stethoscope className="h-4 w-4" /> },
    { href: '/app/appointments', label: 'My appointments', icon: <CalendarDays className="h-4 w-4" /> },
    { href: '/app/records', label: 'Medical records', icon: <FileText className="h-4 w-4" /> },
    { href: '/app/ratings', label: 'Rate a doctor', icon: <Star className="h-4 w-4" /> },
    { href: '/app/profile', label: 'Profile', icon: <UserRound className="h-4 w-4" /> },
  ],
  doctor: [
    { href: '/doctor', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, exact: true },
    { href: '/doctor/appointments', label: 'Appointments', icon: <CalendarDays className="h-4 w-4" /> },
    { href: '/doctor/records', label: 'Medical records', icon: <FileText className="h-4 w-4" /> },
    { href: '/doctor/profile', label: 'Profile', icon: <UserRound className="h-4 w-4" /> },
  ],
  admin: [
    { href: '/admin', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, exact: true },
    { href: '/admin/appointments', label: 'Booking review', icon: <CalendarDays className="h-4 w-4" /> },
    { href: '/admin/doctors', label: 'Doctors', icon: <Stethoscope className="h-4 w-4" /> },
    { href: '/admin/search', label: 'Directory', icon: <Search className="h-4 w-4" /> },
    { href: '/admin/records', label: 'Medical records', icon: <FileText className="h-4 w-4" /> },
    { href: '/admin/ratings', label: 'Ratings', icon: <Star className="h-4 w-4" /> },
    { href: '/admin/profile', label: 'Profile', icon: <Users className="h-4 w-4" /> },
  ],
};

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ role, children }: { role: Role; children: ReactNode }) {
  const t = useT();
  const pathname = usePathname();
  const router = useRouter();
  const { session, logout } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const items = NAV[role];

  const sidebar = (
    <div className="flex h-full flex-col gap-6 px-4 py-5">
      <div className="flex items-center justify-between">
        <Brand href="/" />
        <button
          type="button"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label={t('Close menu')}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[12px] font-semibold text-slate-600 ring-1 ring-slate-200/70">
        <ShieldCheck className="h-3.5 w-3.5 text-brand-600" />
        {t('{role} workspace', { role: t(ROLE_LABEL[role]) })}</div>

      <nav className="flex flex-1 flex-col gap-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn('nav-link', isActive(pathname, item.href, item.exact) && 'nav-link-active')}
          >
            {item.icon}
            {t(item.label)}
          </Link>
        ))}
      </nav>

      <div className="space-y-3 border-t border-slate-100 pt-4">
        <LanguageSwitcher className="w-full" />
        <ThemeSwitcher className="w-full" />
        <div className="px-1">
          <p className="truncate text-[13px] font-semibold text-ink">{session?.name || t('Signed in')}</p>
          <p className="truncate text-[12px] text-slate-500">{session?.email}</p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.replace('/login');
          }}
          className="nav-link w-full text-rose-600 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4" />{t('Sign out')}</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-page">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200/80 bg-surface lg:block">{sidebar}</aside>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-panel/40 backdrop-blur-[1px]" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-surface shadow-lift">{sidebar}</aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200/70 bg-surface/85 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setOpen(true)}
            aria-label={t('Open menu')}
          >
            <Menu className="h-5 w-5" />
          </button>
          <Brand compact />
          <span className="text-sm font-semibold text-slate-700">{t(ROLE_LABEL[role])}</span>
          <LanguageSwitcher className="ml-auto" />
          <ThemeSwitcher compact />
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
