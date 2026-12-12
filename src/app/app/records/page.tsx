'use client';

import Link from 'next/link';
import { useCallback } from 'react';
import { ArrowRight, FileText, FlaskConical, Pill } from 'lucide-react';
import { EmptyState, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Card, PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { patientMedicalRecords } from '@/lib/endpoints';
import { asList, formatDate } from '@/lib/format';
import { useT } from '@/i18n';

export default function PatientRecordsPage() {
  const t = useT();
  const fetcher = useCallback(() => patientMedicalRecords(), []);
  const { data, error, loading, reload } = useApi(fetcher);
  const records = data?.data ?? [];

  return (
    <div>
      <PageHeader
        eyebrow={t('Medical records')}
        title={t('Your history')}
        description={t('Each confirmed visit ends with one record. The same content is emailed to you as a prescription PDF.')}
      />

      {loading ? (
        <SkeletonRows rows={3} />
      ) : error ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : records.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title={t('No records yet')}
          description={t('Once a doctor writes the record for a confirmed appointment, it appears here.')}
          action={
            <Link href="/app/appointments" className="btn-secondary btn-sm">{t('View appointments')}</Link>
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
                <Link key={record.id} href={`/app/records/${record.id}`} className="card card-hover block p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-ink">{record.diagnosis || t('Visit record')}</p>
                      <p className="mt-0.5 truncate text-[12px] text-slate-500">
                        {record.doctorData?.doctorName ? t('Dr. {name}', { name: record.doctorData.doctorName }) : t('Doctor')}
                        {record.doctorData?.specialization ? ` · ${t(record.doctorData.specialization)}` : ''}
                      </p>
                    </div>
                    <ArrowRight className="rtl-flip h-4 w-4 shrink-0 text-slate-300" />
                  </div>

                  <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-slate-600">{record.notes}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-slate-500">
                    <span>{record.appointmentData?.dateTime ? formatDate(record.appointmentData.dateTime) : t('Date unavailable')}</span>
                    {medications.length ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Pill className="h-3.5 w-3.5 text-slate-400" />
                        {t('{n} medications', { n: medications.length })}
                      </span>
                    ) : null}
                    {tests.length ? (
                      <span className="inline-flex items-center gap-1.5">
                        <FlaskConical className="h-3.5 w-3.5 text-slate-400" />
                        {t('{n} tests', { n: tests.length })}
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
