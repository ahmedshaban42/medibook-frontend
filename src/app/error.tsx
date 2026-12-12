'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="shell flex min-h-[70vh] flex-col items-center justify-center text-center">
      <p className="eyebrow mb-3">{t('Something broke')}</p>
      <h1 className="text-2xl font-bold text-ink">{t('This screen failed to render')}</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">{error.message}</p>
      <Button className="mt-6" onClick={reset}>{t('Try again')}</Button>
    </div>
  );
}
