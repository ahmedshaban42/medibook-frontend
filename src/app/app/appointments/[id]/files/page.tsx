'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useState } from 'react';
import { ArrowLeft, Paperclip, UploadCloud } from 'lucide-react';
import { Alert, ErrorNote, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Select } from '@/components/ui/form';
import { Card, PageHeader } from '@/components/ui/surface';
import { AppointmentStatusBadge } from '@/components/appointments/status-badge';
import { useApi } from '@/lib/useApi';
import { myAppointments, uploadAppointmentFiles } from '@/lib/endpoints';
import { formatDateTime } from '@/lib/format';
import { ACCEPTED_IMAGE_TYPES, FILE_TYPES, MAX_FILES_PER_UPLOAD } from '@/lib/constants';
import { useT } from '@/i18n';

export default function AppointmentFilesPage() {
  const t = useT();
  const params = useParams<{ id: string }>();
  const appointmentId = Number(params?.id);

  const fetcher = useCallback(() => myAppointments(), []);
  const { data, error, loading, reload } = useApi(fetcher);
  const appointment = (data?.data ?? []).find((item) => item.id === appointmentId) ?? null;

  const [fileType, setFileType] = useState<string>('x-ray');
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<unknown>(null);
  const [uploaded, setUploaded] = useState(0);

  const onPick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    setFormError(null);
    if (picked.length > MAX_FILES_PER_UPLOAD) {
      setFormError(new Error(t('You can attach at most {n} images per upload.', { n: MAX_FILES_PER_UPLOAD })));
      setFiles(picked.slice(0, MAX_FILES_PER_UPLOAD));
      return;
    }
    setFiles(picked);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (files.length === 0) {
      setFormError(new Error(t('Choose at least one image first.')));
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      await uploadAppointmentFiles(appointmentId, fileType, files);
      setUploaded((count) => count + files.length);
      setFiles([]);
    } catch (err) {
      setFormError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <SkeletonRows rows={3} />;
  if (error) return <LoadFailure error={error} onRetry={reload} />;

  if (!appointment) {
    return (
      <Card className="p-8 text-center">
        <p className="text-[14px] font-semibold text-ink">{t('Appointment not found')}</p>
        <p className="mt-1 text-[13px] text-slate-500">{t('It may have been cancelled.')}</p>
        <Link href="/app/appointments" className="btn-secondary btn-sm mt-4">{t('Back to appointments')}</Link>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/app/appointments"
        className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-brand-700"
      >
        <ArrowLeft className="rtl-flip h-3.5 w-3.5" />{t('All appointments')}</Link>

      <PageHeader
        eyebrow={t('Appointment #APT-{id}', { id: appointment.id })}
        title={t('Attach images to this visit')}
        description={t("X-rays, lab results and scans go straight to the doctor's view of the appointment.")}
      />

      <Card className="mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="text-[13px] font-semibold text-ink">{formatDateTime(appointment.dateTime)}</p>
          <p className="text-[12px] text-slate-500">
            {appointment.appointmenttype === 'video' ? t('Video visit') : t('In person')}{t(' · Doctor #{id}', { id: appointment.doctor_id })}
          </p>
        </div>
        <AppointmentStatusBadge status={appointment.appointmentStatus} />
      </Card>

      <Card className="p-6">
        <form onSubmit={submit} className="space-y-4">
          <Field label={t('File type')} htmlFor="fileType" hint={t('Tell the doctor what the images are.')}>
            <Select id="fileType" value={fileType} onChange={(event) => setFileType(event.target.value)}>
              {FILE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {t(type)}
                </option>
              ))}
            </Select>
          </Field>

          <Field label={t('Images')} htmlFor="files" hint={t('Up to 5 files per upload. The API accepts JPEG images only.')}>
            <label
              htmlFor="files"
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-8 text-center transition hover:border-brand-400 hover:bg-brand-50/40"
            >
              <UploadCloud className="h-6 w-6 text-slate-400" />
              <span className="text-[13px] font-semibold text-ink">
                {files.length ? t('{n} files selected', { n: files.length }) : 'Choose images'}
              </span>
              <span className="text-[12px] text-slate-500">{t('JPEG, up to 5 at a time')}</span>
              <input id="files" type="file" multiple accept={ACCEPTED_IMAGE_TYPES} className="hidden" onChange={onPick} />
            </label>
          </Field>

          {files.length ? (
            <ul className="space-y-1.5">
              {files.map((file) => (
                <li
                  key={file.name}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-[12px] text-slate-600"
                >
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <Paperclip className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{file.name}</span>
                  </span>
                  <span className="shrink-0 text-slate-400">{t('{n} KB', { n: Math.round(file.size / 1024) })}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {uploaded > 0 ? (
            <Alert tone="success" title={t('{n} files uploaded', { n: uploaded })}>{t('The doctor will see them attached to this appointment.')}</Alert>
          ) : null}

          <ErrorNote error={formError} />

          <Button type="submit" loading={submitting} disabled={files.length === 0}>{t('Upload images')}</Button>
        </form>
      </Card>

      <Alert tone="info" className="mt-4" title={t('Why nothing is listed here')}>{t("The API has no endpoint that lists a patient's uploaded files, so this page cannot show them again. The doctor sees them in the day view of the appointment.")}</Alert>
    </div>
  );
}
