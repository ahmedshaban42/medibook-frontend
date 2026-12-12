'use client';

import Link from 'next/link';
import { useCallback, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, FileText, Paperclip, Video } from 'lucide-react';
import { AppointmentStatusBadge } from '@/components/appointments/status-badge';
import { Alert, EmptyState, ErrorNote, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Card, PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { completeAppointment, doctorDayAppointments, doctorMedicalRecords } from '@/lib/endpoints';
import { formatDateTime, formatTime, toDateInputValue } from '@/lib/format';
import { useT } from '@/i18n';
function prettyFileName(name: string): string {
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}
export default function DoctorAppointmentsPage() {
  const t = useT();
  const [date, setDate] = useState(toDateInputValue(new Date()));
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const fetcher = useCallback(async () => {
    const [day, records] = await Promise.all([doctorDayAppointments(date), doctorMedicalRecords()]);
    return { day: day.allAppointments ?? [], records: records.data ?? [] };
  }, [date]);

  const { data, error, loading, reload } = useApi(fetcher, [date]);

  const appointments = data?.day ?? [];
  const records = data?.records ?? [];

  const patientNames = useMemo(() => {
    const map = new Map<number, string>();
    records.forEach((record) => {
      if (record.patientData?.id) map.set(record.patientData.id, record.patientData.patientName);
    });
    return map;
  }, [records]);

  const recordByAppointment = useMemo(() => {
    const map = new Map<number, number>();
    records.forEach((record) => {
      if (record.appointmentData?.id) map.set(record.appointmentData.id, record.id);
    });
    return map;
  }, [records]);

  const markCompleted = async (appointmentId: number) => {
    setBusyId(appointmentId);
    setActionError(null);
    setNotice(null);
    try {
      await completeAppointment(appointmentId);
      setNotice(t('Appointment #APT-{id} marked as completed.', { id: appointmentId }));
      reload();
    } catch (err) {
      setActionError(err);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={t('Schedule')}
        title={t('Appointments')}
        description={t('Pick a day to see its bookings. Only confirmed appointments can be closed or get a medical record.')}
      />

      <Card className="mb-5 flex flex-wrap items-end gap-3 p-4">
        <Field label={t('Day')} htmlFor="day" className="w-full sm:w-56">
          <Input id="day" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </Field>
        <Button variant="secondary" onClick={() => setDate(toDateInputValue(new Date()))} icon={<CalendarDays className="h-4 w-4" />}>{t('Today')}</Button>
        <p className="ml-auto text-[12px] text-slate-500">{t('{n} appointment(s) on this day', { n: appointments.length })}</p>
      </Card>

      {notice ? (
        <Alert tone="success" className="mb-4">
          {notice}
        </Alert>
      ) : null}
      {actionError ? (
        <div className="mb-4">
          <ErrorNote error={actionError} />
        </div>
      ) : null}

      {loading ? (
        <SkeletonRows rows={3} />
      ) : error ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-5 w-5" />}
          title={t('Nothing on this day')}
          description={t('Try another date, or ask the clinic administrator to confirm pending bookings.')}
        />
      ) : (
        <div className="space-y-3">
          {appointments
            .slice()
            .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime())
            .map((appointment) => {
              const recordId = recordByAppointment.get(appointment.id);
              const files = appointment.appointmentFileData ?? [];
              return (
                <Card key={appointment.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-[12px] font-semibold text-slate-700">
                          {formatTime(appointment.dateTime)}
                        </span>
                        <p className="truncate text-[14px] font-semibold text-ink">
                          {patientNames.get(appointment.patient_id) ?? t('Patient #{id}', { id: appointment.patient_id })}
                        </p>
                      </div>
                      <p className="mt-1 text-[12px] text-slate-500">
                        {formatDateTime(appointment.dateTime)} · {appointment.appointmenttype === 'video' ? t('Video visit') : t('In person')} ·{' '}
                        <span className="font-mono">{t('#APT-{id}', { id: appointment.id })}</span>
                      </p>
                    </div>
                    <AppointmentStatusBadge status={appointment.appointmentStatus} />
                  </div>

                  {files.length ? (
                    <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <Paperclip className="h-3.5 w-3.5" />{t('Patient files')}</p>
                      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {files.map((file) => (
                          <li key={file.id}>
                            <a
                              href={file.fileurl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2 text-[12px] ring-1 ring-slate-200 transition hover:ring-brand-300"
                            >
                              <span className="truncate">{prettyFileName(file.fileName)}</span>
                              <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{file.fileType}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    {appointment.appointmentStatus === 'confirmed' ? (
                      <>
                        {recordId ? (
                          <Link href={`/doctor/records/${recordId}`} className="btn-secondary btn-sm">
                            <FileText className="h-3.5 w-3.5" />{t('Open record')}</Link>
                        ) : (
                          <Link href={`/doctor/records/new/${appointment.id}`} className="btn-primary btn-sm">
                            <FileText className="h-3.5 w-3.5" />{t('Write record')}</Link>
                        )}
                        <Button
                          variant="secondary"
                          size="sm"
                          loading={busyId === appointment.id}
                          onClick={() => markCompleted(appointment.id)}
                          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                        >{t('Mark completed')}</Button>
                      </>
                    ) : appointment.appointmentStatus === 'completed' ? (
                      recordId ? (
                        <Link href={`/doctor/records/${recordId}`} className="btn-secondary btn-sm">
                          <FileText className="h-3.5 w-3.5" />{t('Open record')}</Link>
                      ) : (
                        <p className="text-[12px] text-slate-500">{t('Closed without a record. The API only accepts records for confirmed visits.')}</p>
                      )
                    ) : (
                      <p className="text-[12px] text-slate-500">
                        {appointment.appointmentStatus === 'pending'
                          ? t('Waiting for the clinic to confirm this booking.')
                          : t('Cancelled by the clinic.')}
                      </p>
                    )}
                    {appointment.zoomLink ? (
                      <a href={appointment.zoomLink} target="_blank" rel="noreferrer" className="btn-secondary btn-sm">
                        <Video className="h-3.5 w-3.5" />{t('Zoom')}</a>
                    ) : null}
                  </div>
                </Card>
              );
            })}
        </div>
      )}
    </div>
  );
}
