'use client';

import Link from 'next/link';
import { useT } from '@/i18n';

export default function NotFound() {
  const t = useT();
  return (
    <div className="shell flex min-h-[70vh] flex-col items-center justify-center text-center">
      <p className="eyebrow mb-3">404</p>
      <h1 className="text-3xl font-bold text-ink">{t('This page does not exist')}</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">{t('The link may be broken, or the appointment or record it pointed to was removed.')}</p>
      <Link href="/" className="btn-primary mt-6">{t('Back to home')}</Link>
    </div>
  );
}
