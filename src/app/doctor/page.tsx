'use client';

import Link from 'next/link';
import { useCallback, useMemo } from 'react';
import { CalendarDays, ClipboardList, FileText, Stethoscope } from 'lucide-react';
import { AppointmentStatusBadge } from '@/components/appointments/status-badge';
import { Alert, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Card, PageHeader, Stat } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { doctorDayAppointments, doctorMedicalRecords } from '@/lib/endpoints';
import { useAuth } from '@/lib/auth';
import { formatDateTime, toDateInputValue } from '@/lib/format';

export default function DoctorDashboard() {
  const { session } = useAuth();
  const today = useMemo(() => toDateInputValue(new Date()), []);

  const fetcher = useCallback(async () => {
    const [day, records] = await Promise.all([doctorDayAppointments(today), doctorMedicalRecords()]);
    return { day: day.allAppointments ?? [], records: records.data ?? [] };
  }, [today]);

  const { data, error, loading, reload } = useApi(fetcher);

  const appointments = data?.day ?? [];
  const records = data?.records ?? [];

  const patientNames = useMemo(() => {
    const map = new Map<number, string>();
    records.forEach((record) => {
      if (record.patientData?.id) map.set(record.patientData.id, record.patientData.patientName);
    });
    return map;
  }, [records]);

  const confirmed = appointments.filter((item) => item.appointmentStatus === 'confirmed').length;
  const completed = appointments.filter((item) => item.appointmentStatus === 'completed').length;
  const firstName = (session?.name ?? 'Doctor').split(' ')[0];

  return (
    <div>
      <PageHeader
        eyebrow="Doctor dashboard"
        title={`Good to see you, Dr. ${firstName}`}
        description="Your schedule for today, and the records you have written."
        action={
          <Link href="/doctor/appointments" className="btn-primary">
            <CalendarDays className="h-4 w-4" />
            Open the day view
          </Link>
        }
      />

      {loading ? (
        <SkeletonRows rows={4} />
      ) : error ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Today" value={appointments.length} hint="appointments" icon={<CalendarDays className="h-4 w-4" />} />
            <Stat label="Confirmed" value={confirmed} hint="ready to be seen" icon={<Stethoscope className="h-4 w-4" />} />
            <Stat label="Completed" value={completed} hint="closed today" icon={<ClipboardList className="h-4 w-4" />} />
            <Stat label="Records written" value={records.length} hint="all time" icon={<FileText className="h-4 w-4" />} />
          </div>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-[15px] font-semibold">Today</h2>
              <Link href="/doctor/appointments" className="text-[13px] font-semibold text-brand-700 hover:underline">
                Change date
              </Link>
            </div>

            {appointments.length === 0 ? (
              <p className="px-5 py-10 text-center text-[13px] text-slate-500">Nothing scheduled for today.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {appointments
                  .slice()
                  .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime())
                  .map((appointment) => (
                    <li key={appointment.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-ink">
                          {patientNames.get(appointment.patient_id) ?? `Patient #${appointment.patient_id}`}
                        </p>
                        <p className="text-[12px] text-slate-500">
                          {formatDateTime(appointment.dateTime)} ·{' '}
                          {appointment.appointmenttype === 'video' ? 'Video visit' : 'In person'} ·{' '}
                          <span className="font-mono">#APT-{appointment.id}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <AppointmentStatusBadge status={appointment.appointmentStatus} />
                        {appointment.appointmentStatus === 'confirmed' ? (
                          <Link href={`/doctor/records/new/${appointment.id}`} className="btn-secondary btn-sm">
                            Write record
                          </Link>
                        ) : null}
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </Card>

          <Alert tone="info" title="Patient names">
            The doctor day endpoint returns appointment rows without patient details. Names above come from records you have already written;
            everything else shows the patient id.
          </Alert>
        </div>
      )}
    </div>
  );
}
