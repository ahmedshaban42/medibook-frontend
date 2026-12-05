'use client';

import Link from 'next/link';
import { useCallback } from 'react';
import { ArrowRight, FileText, FlaskConical, Pill } from 'lucide-react';
import { EmptyState, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Card, PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { patientMedicalRecords } from '@/lib/endpoints';
import { asList, formatDate } from '@/lib/format';

export default function PatientRecordsPage() {
  const fetcher = useCallback(() => patientMedicalRecords(), []);
  const { data, error, loading, reload } = useApi(fetcher);
  const records = data?.data ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="Medical records"
        title="Your history"
        description="Each confirmed visit ends with one record. The same content is emailed to you as a prescription PDF."
      />

      {loading ? (
        <SkeletonRows rows={3} />
      ) : error ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : records.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title="No records yet"
          description="Once a doctor writes the record for a confirmed appointment, it appears here."
          action={
            <Link href="/app/appointments" className="btn-secondary btn-sm">
              View appointments
            </Link>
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
                      <p className="truncate text-[14px] font-semibold text-ink">{record.diagnosis || 'Visit record'}</p>
                      <p className="mt-0.5 truncate text-[12px] text-slate-500">
                        {record.doctorData?.doctorName ? `Dr. ${record.doctorData.doctorName}` : 'Doctor'}
                        {record.doctorData?.specialization ? ` · ${record.doctorData.specialization}` : ''}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-300" />
                  </div>

                  <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-slate-600">{record.notes}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-slate-500">
                    <span>{record.appointmentData?.dateTime ? formatDate(record.appointmentData.dateTime) : 'Date unavailable'}</span>
                    {medications.length ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Pill className="h-3.5 w-3.5 text-slate-400" />
                        {medications.length} medication{medications.length === 1 ? '' : 's'}
                      </span>
                    ) : null}
                    {tests.length ? (
                      <span className="inline-flex items-center gap-1.5">
                        <FlaskConical className="h-3.5 w-3.5 text-slate-400" />
                        {tests.length} test{tests.length === 1 ? '' : 's'}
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
