'use client';

import Link from 'next/link';
import { useCallback, useMemo, useState } from 'react';
import { CalendarClock, CalendarX2, FileText, Paperclip, Video } from 'lucide-react';
import { AppointmentStatusBadge } from '@/components/appointments/status-badge';
import { Alert, EmptyState, ErrorNote, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/form';
import { Avatar, Card, Modal, PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { cancelAppointment, listDoctorsForPatient, myAppointments, rescheduleAppointment } from '@/lib/endpoints';
import { addDays, formatDateTime, localTimeZone, toApiDateTime, toDateInputValue } from '@/lib/format';
import { BOOKING_CLOSE_HOUR, BOOKING_OPEN_HOUR } from '@/lib/constants';
import type { Appointment, Doctor } from '@/lib/types';
import { useT } from '@/i18n';

const SLOTS: string[] = (() => {
  const slots: string[] = [];
  for (let hour = BOOKING_OPEN_HOUR; hour < BOOKING_CLOSE_HOUR; hour += 1) {
    slots.push(`${String(hour).padStart(2, '0')}:00`);
    slots.push(`${String(hour).padStart(2, '0')}:30`);
  }
  return slots;
})();

export default function PatientAppointmentsPage() {
  const t = useT();
  const fetcher = useCallback(async () => {
    const [appointments, doctors] = await Promise.all([
      myAppointments(),
      listDoctorsForPatient().catch(() => ({ doctors: [] as Doctor[] })),
    ]);
    return { appointments: appointments.data ?? [], doctors: doctors.doctors ?? [] };
  }, []);

  const { data, error, loading, reload } = useApi(fetcher);

  const doctorById = useMemo(() => {
    const map = new Map<number, Doctor>();
    (data?.doctors ?? []).forEach((doctor) => map.set(doctor.id, doctor));
    return map;
  }, [data?.doctors]);

  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);
  const [rescheduleFor, setRescheduleFor] = useState<Appointment | null>(null);
  const [cancelFor, setCancelFor] = useState<Appointment | null>(null);
  const [busy, setBusy] = useState(false);

  const tomorrow = useMemo(() => addDays(new Date(), 1), []);
  const [newDate, setNewDate] = useState(toDateInputValue(tomorrow));
  const [newTime, setNewTime] = useState('10:00');
  const [zone, setZone] = useState(localTimeZone());

  const appointments = data?.appointments ?? [];

  const openReschedule = (appointment: Appointment) => {
    setActionError(null);
    setNotice(null);
    setRescheduleFor(appointment);
    const current = new Date(appointment.dateTime);
    const next = Number.isNaN(current.getTime()) || current.getTime() < Date.now() ? tomorrow : addDays(current, 1);
    setNewDate(toDateInputValue(next));
    setNewTime('10:00');
  };

  const submitReschedule = async () => {
    if (!rescheduleFor) return;
    setBusy(true);
    setActionError(null);
    try {
      const result = await rescheduleAppointment({
        appointmentid: rescheduleFor.id,
        newDateTime: toApiDateTime(newDate, newTime),
        timezone: zone,
      });
      setNotice(t('Appointment #APT-{id} moved to {time}.', { id: rescheduleFor.id, time: result.cairoTime }));
      setRescheduleFor(null);
      reload();
    } catch (err) {
      setActionError(err);
    } finally {
      setBusy(false);
    }
  };

  const submitCancel = async () => {
    if (!cancelFor) return;
    setBusy(true);
    setActionError(null);
    try {
      await cancelAppointment(cancelFor.id);
      setNotice(t('Appointment #APT-{id} cancelled. A confirmation email is on its way.', { id: cancelFor.id }));
      setCancelFor(null);
      reload();
    } catch (err) {
      setActionError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={t('My appointments')}
        title={t('Appointments')}
        description={t('Every booking you have made, newest first. Reschedule or cancel until the visit is completed.')}
        action={
          <Link href="/app/doctors" className="btn-primary">{t('Book another')}</Link>
        }
      />

      {notice ? (
        <Alert tone="success" className="mb-4">
          {notice}
        </Alert>
      ) : null}

      {loading ? (
        <SkeletonRows rows={3} />
      ) : error ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-5 w-5" />}
          title={t('No appointments yet')}
          description={t('Request a slot with one of the doctors in the directory and it will show up here.')}
          action={
            <Link href="/app/doctors" className="btn-primary btn-sm">{t('Find a doctor')}</Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {appointments
            .slice()
            .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime())
            .map((appointment) => {
              const doctor = doctorById.get(appointment.doctor_id);
              const record = appointment.MedicalHistoryAppointmentData?.[0];
              const canChange = appointment.appointmentStatus !== 'completed' && appointment.appointmentStatus !== 'canceld';
              return (
                <Card key={appointment.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar src={doctor?.profileImage} name={doctor?.doctorName ?? t('Doctor')} size={44} />
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-ink">
                          {doctor ? t('Dr. {name}', { name: doctor.doctorName }) : t('Doctor #{id}', { id: appointment.doctor_id })}
                        </p>
                        <p className="truncate text-[12px] text-slate-500">
                          {doctor?.specialization ?? t('Specialty unavailable')} · <span className="font-mono">{t('#APT-{id}', { id: appointment.id })}</span>
                        </p>
                      </div>
                    </div>
                    <AppointmentStatusBadge status={appointment.appointmentStatus} />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-slate-600">
                    <span className="font-medium text-ink">{formatDateTime(appointment.dateTime)}</span>
                    <span className="inline-flex items-center gap-1.5">
                      {appointment.appointmenttype === 'video' ? <Video className="h-3.5 w-3.5 text-brand-600" /> : null}
                      {appointment.appointmenttype === 'video' ? t('Video visit') : t('In person')}
                    </span>
                    {record ? (
                      <Link
                        href={`/app/records/${record.id}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline"
                      >
                        <FileText className="h-3.5 w-3.5" />{t('View record')}</Link>
                    ) : null}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    {canChange ? (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openReschedule(appointment)}
                          icon={<CalendarClock className="h-3.5 w-3.5" />}
                        >{t('Reschedule')}</Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setCancelFor(appointment)}
                          icon={<CalendarX2 className="h-3.5 w-3.5" />}
                        >{t('Cancel')}</Button>
                      </>
                    ) : null}
                    <Link href={`/app/appointments/${appointment.id}/files`} className="btn-secondary btn-sm">
                      <Paperclip className="h-3.5 w-3.5" />{t('Attach files')}</Link>
                    {appointment.zoomLink && canChange ? (
                      <a href={appointment.zoomLink} target="_blank" rel="noreferrer" className="btn-primary btn-sm">
                        <Video className="h-3.5 w-3.5" />{t('Join Zoom')}</a>
                    ) : null}
                  </div>
                </Card>
              );
            })}
        </div>
      )}

      <Modal
        open={Boolean(rescheduleFor)}
        onClose={() => setRescheduleFor(null)}
        title={t('Reschedule #APT-{id}', { id: rescheduleFor?.id ?? '' })}
        description={t('Pick a new date and time. The clinic is told automatically.')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRescheduleFor(null)}>{t('Keep as is')}</Button>
            <Button onClick={submitReschedule} loading={busy}>{t('Save new time')}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('New date')} htmlFor="new-date">
              <Input
                id="new-date"
                type="date"
                min={toDateInputValue(tomorrow)}
                value={newDate}
                onChange={(event) => setNewDate(event.target.value)}
              />
            </Field>
            <Field label={t('New time')} htmlFor="new-time">
              <Select id="new-time" value={newTime} onChange={(event) => setNewTime(event.target.value)}>
                {SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label={t('Your timezone')} htmlFor="zone">
            <Input id="zone" value={zone} onChange={(event) => setZone(event.target.value)} />
          </Field>
          <ErrorNote error={actionError} />
        </div>
      </Modal>

      <Modal
        open={Boolean(cancelFor)}
        onClose={() => setCancelFor(null)}
        title={t('Cancel #APT-{id}?', { id: cancelFor?.id ?? '' })}
        description={t('The appointment is removed from the schedule. You can book again afterwards.')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelFor(null)}>{t('Keep it')}</Button>
            <Button variant="danger" onClick={submitCancel} loading={busy}>{t('Cancel appointment')}</Button>
          </>
        }
      >
        <ErrorNote error={actionError} />
        <p className="text-[13px] leading-relaxed text-slate-600">{t('The doctor and the clinic will see the slot freed up, and a cancellation email is sent to your inbox.')}</p>
      </Modal>
    </div>
  );
}
