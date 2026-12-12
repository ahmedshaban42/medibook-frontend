'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { ArrowLeft, FileText, Send } from 'lucide-react';
import { Alert, ErrorNote, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Card, PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { createMedicalRecord, doctorMedicalRecords } from '@/lib/endpoints';
import { formatDateTime, linesToList } from '@/lib/format';
import { useT } from '@/i18n';

export default function NewMedicalRecordPage() {
  const t = useT();
  const params = useParams<{ appointmentId: string }>();
  const router = useRouter();
  const appointmentId = Number(params?.appointmentId);

  const fetcher = useCallback(() => doctorMedicalRecords(), []);
  const { data, error, loading, reload } = useApi(fetcher);

  const existing = (data?.data ?? []).find((record) => record.appointmentData?.id === appointmentId);

  const [form, setForm] = useState({ notes: '', diagnosis: '', medications: '', requestedTests: '' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<unknown>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      await createMedicalRecord(appointmentId, {
        notes: form.notes.trim(),
        diagnosis: form.diagnosis.trim(),
        medications: linesToList(form.medications),
        requestedTests: linesToList(form.requestedTests),
      });
      router.push('/doctor/records');
    } catch (err) {
      setFormError(err);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <SkeletonRows rows={4} />;
  if (error) return <LoadFailure error={error} onRetry={reload} />;

  if (existing) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="p-6">
          <h1 className="text-lg font-bold text-ink">{t('This appointment already has a record')}</h1>
          <p className="mt-1 text-[13px] text-slate-600">{t('The API keeps one record per appointment. Open the existing one to correct it.')}</p>
          <Link href={`/doctor/records/${existing.id}`} className="btn-primary mt-5">
            <FileText className="h-4 w-4" />{t('Open record #{id}', { id: existing.id })}
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/doctor/appointments"
        className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-brand-700"
      >
        <ArrowLeft className="rtl-flip h-3.5 w-3.5" />{t('Back to the schedule')}</Link>

      <PageHeader
        eyebrow={t('Appointment #APT-{id}', { id: appointmentId })}
        title={t('Write the medical record')}
        description={t('Saving this renders a prescription PDF and emails it to the patient.')}
      />

      <Card className="p-6">
        <form onSubmit={submit} className="space-y-4">
          <Field label={t('Diagnosis')} htmlFor="diagnosis" hint={t("Shown as the record title on the patient's history.")}>
            <Input
              id="diagnosis"
              required
              value={form.diagnosis}
              onChange={(event) => setForm((current) => ({ ...current, diagnosis: event.target.value }))}
              placeholder={t('Acute sinusitis')}
            />
          </Field>

          <Field label={t('Notes')} htmlFor="notes">
            <Textarea
              id="notes"
              required
              value={form.notes}
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
              placeholder={t('Symptoms, findings, advice given…')}
              className="min-h-[120px]"
            />
          </Field>

          <Field
            label={t('Medications')}
            htmlFor="medications"
            hint={t('One per line. The API stores a list and prints it on the prescription.')}
          >
            <Textarea
              id="medications"
              value={form.medications}
              onChange={(event) => setForm((current) => ({ ...current, medications: event.target.value }))}
              placeholder={'Amoxicillin 500mg — 3x daily, 7 days\nParacetamol 500mg — as needed'}
            />
          </Field>

          <Field label={t('Requested tests')} htmlFor="tests" hint={t('One per line.')}>
            <Textarea
              id="tests"
              value={form.requestedTests}
              onChange={(event) => setForm((current) => ({ ...current, requestedTests: event.target.value }))}
              placeholder={'Complete blood count\nChest x-ray'}
            />
          </Field>

          <ErrorNote error={formError} />

          <Alert tone="info">{t('The record is final once saved: the patient receives the PDF immediately. You can still correct the fields afterwards.')}</Alert>

          <Button type="submit" loading={busy} icon={<Send className="h-4 w-4" />}>{t('Save record and email the prescription')}</Button>
        </form>
      </Card>
    </div>
  );
}
