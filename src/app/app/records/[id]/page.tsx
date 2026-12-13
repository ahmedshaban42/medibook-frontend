'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useState } from 'react';
import { ArrowLeft, CalendarDays, Download, FlaskConical, Mail, Pill, Stethoscope, UserRound } from 'lucide-react';
import { LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Card, PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { patientMedicalRecord, prescriptionPdf } from '@/lib/endpoints';
import { errorText } from '@/lib/api';
import { asList, formatDateTime } from '@/lib/format';
import { useT } from '@/i18n';

export default function PatientRecordDetailPage() {
  const t = useT();
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';
  const fetcher = useCallback(() => patientMedicalRecord(id), [id]);
  const { data, error, loading, reload } = useApi(fetcher, [id]);

  const record = data?.data;

  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const download = async () => {
    if (!record) return;
    setDownloading(true);
    setDownloadError(null);
    try {
      const blob = await prescriptionPdf(record.id);
      if (!blob.size) {
        setDownloadError(t('The prescription came back empty. Try again in a moment.'));
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `prescription-${record.appointmentData?.id ?? record.id}.pdf`;
      link.rel = 'noopener';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Revoking straight after the click cancels the download in some browsers; keep the URL alive.
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      setDownloadError(errorText(err));
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <SkeletonRows rows={4} />;
  if (error) return <LoadFailure error={error} onRetry={reload} />;
  if (!record) return <Card className="p-8 text-center text-[13px] text-slate-500">{t('Record not found.')}</Card>;

  const medications = asList(record.medications);
  const tests = asList(record.requestedTests);

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/app/records" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-brand-700">
        <ArrowLeft className="rtl-flip h-3.5 w-3.5" />{t('All records')}</Link>

      <PageHeader
        eyebrow={t('Record #{id}', { id: record.id })}
        title={record.diagnosis || t('Visit record')}
        description={record.appointmentData?.dateTime ? formatDateTime(record.appointmentData.dateTime) : undefined}
      />

      <div className="space-y-4">
        <Card className="p-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                <Stethoscope className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t('Doctor')}</p>
                <p className="text-[13px] font-semibold text-ink">
                  {record.doctorData?.doctorName ? t('Dr. {name}', { name: record.doctorData.doctorName }) : t('Unavailable')}
                </p>
                <p className="text-[12px] text-slate-500">{record.doctorData?.specialization ?? ''}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                <CalendarDays className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t('Appointment')}</p>
                <p className="text-[13px] font-semibold text-ink">
                  {record.appointmentData?.id ? t('#APT-{id}', { id: record.appointmentData.id }) : t('Unavailable')}
                </p>
                <p className="text-[12px] text-slate-500">
                  {record.appointmentData?.dateTime ? formatDateTime(record.appointmentData.dateTime) : ''}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-slate-400">{t('Notes')}</h2>
          <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-slate-700">{record.notes}</p>
        </Card>

        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider text-slate-400">
            <Pill className="h-3.5 w-3.5" />{t('Medications')}</h2>
          {medications.length === 0 ? (
            <p className="mt-2 text-[13px] text-slate-500">{t('None prescribed.')}</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {medications.map((item, index) => (
                <li key={`${item}-${index}`} className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[13px] text-slate-700">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider text-slate-400">
            <FlaskConical className="h-3.5 w-3.5" />{t('Requested tests')}</h2>
          {tests.length === 0 ? (
            <p className="mt-2 text-[13px] text-slate-500">{t('No tests requested.')}</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {tests.map((item, index) => (
                <li key={`${item}-${index}`} className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[13px] text-slate-700">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                  {item}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-surface px-4 py-3 text-[12px] text-slate-500">
          <Button variant="secondary" size="sm" loading={downloading} onClick={download} icon={<Download className="h-3.5 w-3.5" />}>{t('Download prescription')}</Button>
          {downloadError ? <span className="text-rose-600">{downloadError}</span> : null}
          <span className="inline-flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5" />{t('Also emailed to you when the doctor saved it.')}</span>
          {record.patientData?.patientName ? (
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="h-3.5 w-3.5" />
              {record.patientData.patientName}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
