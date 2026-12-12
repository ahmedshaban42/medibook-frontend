'use client';

import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/format';
import { errorText } from '@/lib/api';
import { Button } from './button';
import { useT } from '@/i18n';

type Tone = 'info' | 'success' | 'error' | 'warning';

const toneStyles: Record<Tone, { wrap: string; icon: ReactNode }> = {
  info: { wrap: 'border-sky-200 bg-sky-50 text-sky-900', icon: <Info className="h-4 w-4 shrink-0" /> },
  success: { wrap: 'border-brand-200 bg-brand-50 text-brand-900', icon: <CheckCircle2 className="h-4 w-4 shrink-0" /> },
  error: { wrap: 'border-rose-200 bg-rose-50 text-rose-900', icon: <AlertTriangle className="h-4 w-4 shrink-0" /> },
  warning: { wrap: 'border-amber-200 bg-amber-50 text-amber-900', icon: <AlertTriangle className="h-4 w-4 shrink-0" /> },
};

export function Alert({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: Tone;
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm', toneStyles[tone].wrap, className)} role="status">
      <span className="mt-0.5">{toneStyles[tone].icon}</span>
      <div className="min-w-0 space-y-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className="leading-relaxed opacity-95 [overflow-wrap:anywhere]">{children}</div> : null}
      </div>
    </div>
  );
}

export function ErrorNote({ error, className }: { error: unknown; className?: string }) {
  if (!error) return null;
  return (
    <Alert tone="error" className={className}>
      {errorText(error)}
    </Alert>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-surface/60 px-6 py-12 text-center">
      {icon ? <div className="grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-500">{icon}</div> : null}
      <div className="space-y-1">
        <p className="text-sm font-semibold text-ink">{title}</p>
        {description ? <p className="mx-auto max-w-md text-sm text-slate-500">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function SkeletonRows({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton h-16 w-full rounded-xl" />
      ))}
    </div>
  );
}

export function LoadFailure({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const t = useT();
  return (
    <div className="space-y-3">
      <ErrorNote error={error} />
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry} icon={<RefreshCw className="h-3.5 w-3.5" />}>{t('Try again')}</Button>
      ) : null}
    </div>
  );
}
