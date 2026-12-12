'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, FlaskConical, Pill, Save, UserRound } from 'lucide-react';
import { Alert, ErrorNote, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Card, PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { doctorMedicalRecord, updateMedicalRecord } from '@/lib/endpoints';
import { ageFrom, asList, formatDateTime } from '@/lib/format';
import { useT } from '@/i18n';

export default function DoctorRecordDetailPage() {
  const t = useT();
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';

  const fetcher = useCallback(() => doctorMedicalRecord(id), [id]);
  const { data, error, loading, reload } = useApi(fetcher, [id]);
  const record = data?.data;

  const [form, setForm] = useState({ notes: '', diagnosis: '', medications: '', requestedTests: '' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!record) return;
    setForm({
      notes: record.notes ?? '',
      diagnosis: record.diagnosis ?? '',
      medications: asList(record.medications).join('\n'),
      requestedTests: asList(record.requestedTests).join('\n'),
    });
  }, [record]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setFormError(null);
    setNotice(null);
    try {
      await updateMedicalRecord(id, {
        notes: form.notes.trim(),
        diagnosis: form.diagnosis.trim(),
        medications: form.medications
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        requestedTests: form.requestedTests
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      });
      setNotice(t('Record updated.'));
      reload();
    } catch (err) {
      setFormError(err);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <SkeletonRows rows={4} />;
  if (error) return <LoadFailure error={error} onRetry={reload} />;
  if (!record) return <Card className="p-8 text-center text-[13px] text-slate-500">{t('Record not found.')}</Card>;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/doctor/records" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-brand-700">
        <ArrowLeft className="rtl-flip h-3.5 w-3.5" />{t('All records')}</Link>

      <PageHeader
        eyebrow={t('Record #{id}', { id: record.id })}
        title={record.patientData?.patientName ?? t('Patient record')}
        description={record.appointmentData?.dateTime ? formatDateTime(record.appointmentData.dateTime) : undefined}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t('Patient')}</p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink">
            <UserRound className="h-3.5 w-3.5 text-slate-400" />
            {record.patientData?.patientName ?? '—'}
          </p>
          <p className="mt-1 text-[12px] text-slate-500">
            {[record.patientData?.gender, record.patientData?.bloodtype, ageFrom(record.patientData?.DOB)].filter(Boolean).join(' · ')}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t('Appointment')}</p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink">
            <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
            {record.appointmentData?.id ? t('#APT-{id}', { id: record.appointmentData.id }) : '—'}
          </p>
          <p className="mt-1 text-[12px] text-slate-500">
            {record.appointmentData?.dateTime ? formatDateTime(record.appointmentData.dateTime) : ''}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t('Lists')}</p>
          <p className="mt-1 inline-flex items-center gap-3 text-[13px] font-semibold text-ink">
            <span className="inline-flex items-center gap-1">
              <Pill className="h-3.5 w-3.5 text-slate-400" />
              {asList(record.medications).length}
            </span>
            <span className="inline-flex items-center gap-1">
              <FlaskConical className="h-3.5 w-3.5 text-slate-400" />
              {asList(record.requestedTests).length}
            </span>
          </p>
          <p className="mt-1 text-[12px] text-slate-500">{t('medications / tests')}</p>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="text-[15px] font-semibold">{t('Edit the record')}</h2>
        <p className="mt-1 text-[13px] text-slate-500">{t('Changes here are saved to the database. The PDF already emailed to the patient is not re-sent.')}</p>

        <form onSubmit={submit} className="mt-4 space-y-4">
          <Field label={t('Diagnosis')} htmlFor="diagnosis">
            <Input id="diagnosis" required value={form.diagnosis} onChange={(event) => setForm((current) => ({ ...current, diagnosis: event.target.value }))} />
          </Field>
          <Field label={t('Notes')} htmlFor="notes">
            <Textarea
              id="notes"
              required
              value={form.notes}
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
              className="min-h-[120px]"
            />
          </Field>
          <Field label={t('Medications')} htmlFor="medications" hint={t('One per line.')}>
            <Textarea
              id="medications"
              value={form.medications}
              onChange={(event) => setForm((current) => ({ ...current, medications: event.target.value }))}
            />
          </Field>
          <Field label={t('Requested tests')} htmlFor="tests" hint={t('One per line.')}>
            <Textarea
              id="tests"
              value={form.requestedTests}
              onChange={(event) => setForm((current) => ({ ...current, requestedTests: event.target.value }))}
            />
          </Field>

          {notice ? <Alert tone="success">{notice}</Alert> : null}
          <ErrorNote error={formError} />

          <Button type="submit" loading={busy} icon={<Save className="h-4 w-4" />}>{t('Save changes')}</Button>
        </form>
      </Card>
    </div>
  );
}
