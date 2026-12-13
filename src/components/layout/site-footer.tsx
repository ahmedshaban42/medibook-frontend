'use client';

import Link from 'next/link';
import { Brand } from './brand';
import { useT } from '@/i18n';

export function SiteFooter() {
  const t = useT();
  return (
    <footer className="border-t border-slate-200/80 bg-surface">
      <div className="shell flex flex-col gap-6 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm space-y-3">
          <Brand />
          <p className="text-[13px] leading-relaxed text-slate-500">{t('A medical appointment platform: patients book, admins confirm, doctors write the record. Built on a Node.js and MySQL API.')}</p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-[13px] sm:gap-12">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t('Patients')}</p>
            <Link href="/doctors" className="block text-slate-600 hover:text-brand-700">{t('Browse doctors')}</Link>
            <Link href="/register" className="block text-slate-600 hover:text-brand-700">{t('Create an account')}</Link>
            <Link href="/login" className="block text-slate-600 hover:text-brand-700">{t('Sign in')}</Link>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t('Staff')}</p>
            <Link href="/login?role=doctor" className="block text-slate-600 hover:text-brand-700">{t('Doctor sign in')}</Link>
            <Link href="/login?role=admin" className="block text-slate-600 hover:text-brand-700">{t('Admin sign in')}</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-100 py-4">
        <div className="shell flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[12px] text-slate-400">
          <p>{t('MediBook · demo project for portfolio purposes only. Please do not enter real medical or personal data. Not a substitute for professional medical advice.')}</p>
          <Link href="/privacy" className="text-slate-500 hover:text-brand-700">{t('Privacy')}</Link>
        </div>
      </div>
    </footer>
  );
}
