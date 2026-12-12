'use client';

import Link from 'next/link';
import { useCallback } from 'react';
import { ArrowRight, FileText, FlaskConical, Pill } from 'lucide-react';
import { EmptyState, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { doctorMedicalRecords } from '@/lib/endpoints';
import { asList, formatDateTime } from '@/lib/format';
import { useT } from '@/i18n';

export default function DoctorRecordsPage() {
  const t = useT();
  const fetcher = useCallback(() => doctorMedicalRecords(), []);
  const { data, error, loading, reload } = useApi(fetcher);
  const records = data?.data ?? [];

  return (
    <div>
      <PageHeader
        eyebrow={t('Medical records')}
        title={t('Records you have written')}
        description={t('One record per appointment. Opening a record lets you correct notes, medications or requested tests.')}
      />

      {loading ? (
        <SkeletonRows rows={3} />
      ) : error ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : records.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title={t('No records yet')}
          description={t('Open a confirmed appointment from the schedule and write the first record.')}
          action={
            <Link href="/doctor/appointments" className="btn-primary btn-sm">{t('Go to the schedule')}</Link>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {records
            .slice()
            .sort((a, b) => b.id - a.id)
            .map((record) => {
              const medications = asList(record.medications);
              const tests = asList(record.requestedTests);
              return (
                <Link key={record.id} href={`/doctor/records/${record.id}`} className="card card-hover block p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-ink">
                        {record.patientData?.patientName ?? t('Patient #{id}', { id: record.patientData?.id ?? '—' })}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-slate-500">{record.diagnosis || t('No diagnosis recorded')}</p>
                    </div>
                    <ArrowRight className="rtl-flip h-4 w-4 shrink-0 text-slate-300" />
                  </div>

                  <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-slate-600">{record.notes}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-slate-500">
                    <span>{record.appointmentData?.dateTime ? formatDateTime(record.appointmentData.dateTime) : t('No date')}</span>
                    {medications.length ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Pill className="h-3.5 w-3.5 text-slate-400" />
                        {medications.length}
                      </span>
                    ) : null}
                    {tests.length ? (
                      <span className="inline-flex items-center gap-1.5">
                        <FlaskConical className="h-3.5 w-3.5 text-slate-400" />
                        {tests.length}
                      </span>
                    ) : null}
                  </div>
                </Link>
              );
            })}
        </div>
      )}
    </div>
  );
}
