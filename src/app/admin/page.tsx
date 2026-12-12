'use client';

import Link from 'next/link';
import { useCallback, useMemo } from 'react';
import { CalendarCheck2, CalendarDays, Clock3, Search, Stethoscope, XCircle } from 'lucide-react';
import { AppointmentStatusBadge } from '@/components/appointments/status-badge';
import { LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Card, PageHeader, Stat } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { adminDayAppointments, allRatings } from '@/lib/endpoints';
import { formatTime, toDateInputValue } from '@/lib/format';
import { useT } from '@/i18n';

export default function AdminDashboard() {
  const t = useT();
  const today = useMemo(() => toDateInputValue(new Date()), []);

  const fetcher = useCallback(async () => {
    const [day, ratings] = await Promise.all([adminDayAppointments(today), allRatings()]);
    return { day: day.allAppointments ?? [], ratings: ratings.rating ?? [] };
  }, [today]);

  const { data, error, loading, reload } = useApi(fetcher);

  const appointments = data?.day ?? [];
  const pending = appointments.filter((item) => item.appointmentStatus === 'pending');
  const confirmed = appointments.filter((item) => item.appointmentStatus === 'confirmed').length;
  const cancelled = appointments.filter((item) => item.appointmentStatus === 'canceld').length;

  return (
    <div>
      <PageHeader
        eyebrow={t('Clinic desk')}
        title={t('Today at a glance')}
        description={t('Review booking requests, keep the doctor list current and answer the phone with facts.')}
        action={
          <Link href="/admin/appointments" className="btn-primary">
            <CalendarCheck2 className="h-4 w-4" />{t('Review bookings')}</Link>
        }
      />

      {loading ? (
        <SkeletonRows rows={4} />
      ) : error ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label={t('Today')} value={appointments.length} hint={t('appointments')} icon={<CalendarDays className="h-4 w-4" />} />
            <Stat label={t('Pending')} value={pending.length} hint={t('need a decision')} icon={<Clock3 className="h-4 w-4" />} />
            <Stat label={t('Confirmed')} value={confirmed} hint={t('on the schedule')} icon={<CalendarCheck2 className="h-4 w-4" />} />
            <Stat label={t('Cancelled')} value={cancelled} hint={t('today')} icon={<XCircle className="h-4 w-4" />} />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h2 className="text-[15px] font-semibold">{t('Waiting for a decision')}</h2>
                <Link href="/admin/appointments" className="text-[13px] font-semibold text-brand-700 hover:underline">{t('Open review')}</Link>
              </div>

              {pending.length === 0 ? (
                <p className="px-5 py-10 text-center text-[13px] text-slate-500">{t('No pending requests for today.')}</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {pending.map((appointment) => (
                    <li key={appointment.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-ink">{appointment.patientData?.patientName ?? t('Patient')}</p>
                        <p className="text-[12px] text-slate-500">
                          {formatTime(appointment.dateTime)} · {appointment.doctorData?.doctorName ? t('Dr. {name}', { name: appointment.doctorData.doctorName }) : t('Doctor')} ·{' '}
                          <span className="font-mono">{t('#APT-{id}', { id: appointment.id })}</span>
                        </p>
                      </div>
                      <AppointmentStatusBadge status={appointment.appointmentStatus} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <div className="space-y-3">
              <Link href="/admin/doctors" className="card card-hover flex items-center gap-3 p-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <Stethoscope className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-ink">{t('Add a doctor')}</p>
                  <p className="text-[12px] text-slate-500">{t('Create the account and verify the email code.')}</p>
                </div>
              </Link>
              <Link href="/admin/search" className="card card-hover flex items-center gap-3 p-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <Search className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-ink">{t('Look someone up')}</p>
                  <p className="text-[12px] text-slate-500">{t('Search doctors and patients by name, phone or email.')}</p>
                </div>
              </Link>
              <Card className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t('Ratings on record')}</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{data?.ratings.length ?? 0}</p>
                <Link href="/admin/ratings" className="mt-2 inline-block text-[13px] font-semibold text-brand-700 hover:underline">{t('Review them')}</Link>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
