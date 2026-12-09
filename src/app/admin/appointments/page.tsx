'use client';

import { useCallback, useMemo, useState } from 'react';
import { CalendarDays, Check, Search, X } from 'lucide-react';
import { AppointmentStatusBadge } from '@/components/appointments/status-badge';
import { Alert, EmptyState, ErrorNote, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { Card, Modal, PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import {
  adminDayAppointments,
  findAppointmentsByDoctorEmail,
  findAppointmentsByPatientEmail,
  reviewBooking,
} from '@/lib/endpoints';
import { formatDateTime, formatTime, toDateInputValue } from '@/lib/format';
import type { DayAppointment } from '@/lib/types';

type Lookup =
  | { mode: 'none' }
  | { mode: 'doctor'; email: string; rows: Array<{ id: number; doctorName: string; specialization: string; appointmentData: DayAppointment[] }> }
  | { mode: 'patient'; email: string; rows: Array<{ id: number; patientName: string; email: string; appointmentData: DayAppointment[] }> };

export default function AdminAppointmentsPage() {
  const [date, setDate] = useState(toDateInputValue(new Date()));
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);

  const [decision, setDecision] = useState<{ appointment: DayAppointment; states: 'confirmed' | 'canceld' } | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const [lookupKind, setLookupKind] = useState<'doctor' | 'patient'>('doctor');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookup, setLookup] = useState<Lookup>({ mode: 'none' });
  const [lookupError, setLookupError] = useState<unknown>(null);

  const fetcher = useCallback(() => adminDayAppointments(date), [date]);
  const { data, error, loading, reload } = useApi(fetcher, [date]);

  const appointments = data?.allAppointments ?? [];
  const counts = useMemo(() => {
    return {
      pending: appointments.filter((item) => item.appointmentStatus === 'pending').length,
      confirmed: appointments.filter((item) => item.appointmentStatus === 'confirmed').length,
      canceld: appointments.filter((item) => item.appointmentStatus === 'canceld').length,
      completed: appointments.filter((item) => item.appointmentStatus === 'completed').length,
    };
  }, [appointments]);

  const openDecision = (appointment: DayAppointment, states: 'confirmed' | 'canceld') => {
    setActionError(null);
    setMessage('');
    setDecision({ appointment, states });
  };

  const submitDecision = async () => {
    if (!decision) return;
    setBusy(true);
    setActionError(null);
    try {
      await reviewBooking(decision.appointment.id, decision.states, message);
      setNotice(
        decision.states === 'confirmed'
          ? `Appointment #APT-${decision.appointment.id} confirmed. The patient was emailed.`
          : `Appointment #APT-${decision.appointment.id} cancelled. The patient was emailed.`,
      );
      setDecision(null);
      reload();
    } catch (err) {
      setActionError(err);
    } finally {
      setBusy(false);
    }
  };

  const runLookup = async (event: React.FormEvent) => {
    event.preventDefault();
    setLookupBusy(true);
    setLookupError(null);
    try {
      if (lookupKind === 'doctor') {
        const result = await findAppointmentsByDoctorEmail(lookupEmail.trim());
        setLookup({ mode: 'doctor', email: lookupEmail.trim(), rows: result.doctordata ?? [] });
      } else {
        const result = await findAppointmentsByPatientEmail(lookupEmail.trim());
        setLookup({ mode: 'patient', email: lookupEmail.trim(), rows: result.patientData ?? [] });
      }
    } catch (err) {
      setLookupError(err);
      setLookup({ mode: 'none' });
    } finally {
      setLookupBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Booking review"
        title="Appointments"
        description="Confirm or cancel the requests for a given day, or pull up one person's whole history by email."
      />

      {notice ? (
        <Alert tone="success" className="mb-4">
          {notice}
        </Alert>
      ) : null}

      <Card className="mb-5 flex flex-wrap items-end gap-3 p-4">
        <Field label="Day" htmlFor="day" className="w-full sm:w-56">
          <Input id="day" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </Field>
        <Button variant="secondary" onClick={() => setDate(toDateInputValue(new Date()))} icon={<CalendarDays className="h-4 w-4" />}>
          Today
        </Button>
        <div className="ml-auto flex flex-wrap gap-2 text-[12px] text-slate-500">
          <span className="rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-700 ring-1 ring-amber-200">pending {counts.pending}</span>
          <span className="rounded-full bg-brand-50 px-2.5 py-1 font-semibold text-brand-700 ring-1 ring-brand-200">confirmed {counts.confirmed}</span>
          <span className="rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 ring-1 ring-rose-200">cancelled {counts.canceld}</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 ring-1 ring-slate-200">completed {counts.completed}</span>
        </div>
      </Card>

      {loading ? (
        <SkeletonRows rows={3} />
      ) : error ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : appointments.length === 0 ? (
        <EmptyState icon={<CalendarDays className="h-5 w-5" />} title="Nothing booked on this day" description="Try another date." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Status</th>
                <th className="text-right">Decision</th>
              </tr>
            </thead>
            <tbody>
              {appointments
                .slice()
                .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime())
                .map((appointment) => (
                  <tr key={appointment.id}>
                    <td className="whitespace-nowrap font-medium text-ink">{formatTime(appointment.dateTime)}</td>
                    <td>
                      <p className="font-medium text-ink">{appointment.patientData?.patientName ?? '—'}</p>
                      <p className="text-[12px] text-slate-500">{appointment.patientData?.phone ?? ''}</p>
                    </td>
                    <td>
                      <p className="font-medium text-ink">
                        {appointment.doctorData?.doctorName ? `Dr. ${appointment.doctorData.doctorName}` : '—'}
                      </p>
                      <p className="text-[12px] text-slate-500">{appointment.doctorData?.specialization ?? ''}</p>
                    </td>
                    <td>
                      <AppointmentStatusBadge status={appointment.appointmentStatus} />
                    </td>
                    <td>
                      <div className="flex justify-end gap-2">
                        {appointment.appointmentStatus === 'completed' ? (
                          <span className="text-[12px] text-slate-400">Completed</span>
                        ) : appointment.appointmentStatus === 'confirmed' ? (
                          <span className="text-[12px] text-slate-400">Already confirmed</span>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openDecision(appointment, 'confirmed')}
                            icon={<Check className="h-3.5 w-3.5" />}
                          >
                            Confirm
                          </Button>
                        )}
                        {appointment.appointmentStatus === 'pending' || appointment.appointmentStatus === 'confirmed' ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-rose-600 hover:bg-rose-50"
                            onClick={() => openDecision(appointment, 'canceld')}
                            icon={<X className="h-3.5 w-3.5" />}
                          >
                            Cancel
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      <Card className="mt-6 p-5">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold">
          <Search className="h-4 w-4 text-brand-600" />
          Look up one person&apos;s history
        </h2>
        <p className="mt-1 text-[13px] text-slate-500">
          The API filters by exact email. Enter the address the person registered with.
        </p>
        <form onSubmit={runLookup} className="mt-4 flex flex-wrap items-end gap-3">
          <Field label="Who" htmlFor="lookup-kind" className="w-full sm:w-40">
            <select
              id="lookup-kind"
              className="input"
              value={lookupKind}
              onChange={(event) => setLookupKind(event.target.value as 'doctor' | 'patient')}
            >
              <option value="doctor">Doctor</option>
              <option value="patient">Patient</option>
            </select>
          </Field>
          <Field label="Email" htmlFor="lookup-email" className="min-w-[240px] flex-1">
            <Input
              id="lookup-email"
              type="email"
              required
              value={lookupEmail}
              onChange={(event) => setLookupEmail(event.target.value)}
              placeholder="person@example.com"
            />
          </Field>
          <Button type="submit" loading={lookupBusy}>
            Search
          </Button>
        </form>

        <div className="mt-4 space-y-3">
          <ErrorNote error={lookupError} />
          {lookup.mode === 'none' ? null : lookup.rows.length === 0 ? (
            <p className="text-[13px] text-slate-500">No one registered with {lookup.email}.</p>
          ) : (
            lookup.rows.map((row) => {
              const appointmentsForRow = row.appointmentData ?? [];
              const title =
                lookup.mode === 'doctor'
                  ? `Dr. ${(row as { doctorName: string }).doctorName}`
                  : (row as { patientName: string }).patientName;
              return (
                <div key={row.id} className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[13px] font-semibold text-ink">{title}</p>
                  {appointmentsForRow.length === 0 ? (
                    <p className="mt-1 text-[12px] text-slate-500">No appointments.</p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {appointmentsForRow.map((appointment) => (
                        <li key={appointment.id} className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-600">
                          <span>
                            <span className="font-mono">#APT-{appointment.id}</span> · {formatDateTime(appointment.dateTime)}
                          </span>
                          <AppointmentStatusBadge status={appointment.appointmentStatus} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })
          )}
        </div>
      </Card>

      <Modal
        open={Boolean(decision)}
        onClose={() => setDecision(null)}
        title={decision?.states === 'confirmed' ? 'Confirm this booking?' : 'Cancel this booking?'}
        description={
          decision
            ? `#APT-${decision.appointment.id} · ${formatDateTime(decision.appointment.dateTime)}`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setDecision(null)}>
              Close
            </Button>
            <Button variant={decision?.states === 'canceld' ? 'danger' : 'primary'} onClick={submitDecision} loading={busy}>
              {decision?.states === 'confirmed' ? 'Confirm booking' : 'Cancel booking'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label={decision?.states === 'canceld' ? 'Reason (sent to the patient)' : 'Note (optional)'} htmlFor="decision-message">
            <Textarea
              id="decision-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={decision?.states === 'canceld' ? 'The doctor is unavailable that morning.' : ''}
            />
          </Field>
          <ErrorNote error={actionError} />
          <p className="text-[12px] text-slate-500">
            {decision?.states === 'confirmed'
              ? 'The patient receives a confirmation email with the date, doctor and specialty.'
              : 'The patient receives a cancellation email that includes this reason.'}
          </p>
        </div>
      </Modal>
    </div>
  );
}
