'use client';

import { StatusBadge } from '@/components/ui/surface';
import { STATUS_META } from '@/lib/constants';
import type { AppointmentStatus } from '@/lib/types';

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.pending;
  return <StatusBadge label={meta.label} className={meta.className} dot={meta.dot} />;
}
