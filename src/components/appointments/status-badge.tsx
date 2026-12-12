'use client';

import { StatusBadge } from '@/components/ui/surface';
import { STATUS_META } from '@/lib/constants';
import type { AppointmentStatus } from '@/lib/types';
import { useT } from '@/i18n';

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const t = useT();
  const meta = STATUS_META[status] ?? STATUS_META.pending;
  return <StatusBadge label={t(meta.label)} className={meta.className} dot={meta.dot} />;
}
