'use client';

import Link from 'next/link';
import { useCallback, useMemo } from 'react';
import { ArrowRight, CalendarDays, CalendarPlus, ClipboardList, Clock3, FileText, Stethoscope, Video } from 'lucide-react';
import { AppointmentStatusBadge } from '@/components/appointments/status-badge';
import { LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Avatar, Card, PageHeader, Stat } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { listDoctorsForPatient, myAppointments, patientMedicalRecords } from '@/lib/endpoints';
import { useAuth } from '@/lib/auth';
import { formatCompactDateTime } from '@/lib/format';
import type { Doctor } from '@/lib/types';

export default function PatientDashboard() {
  const { session } = useAuth();

  const fetcher = useCallback(async () => {
    const [appointments, records, doctors] = await Promise.all([
      myAppointments(),
      patientMedicalRecords(),
      listDoctorsForPatient().catch(() => ({ doctors: [] as Doctor[] })),
    ]);
    return { appointments: appointments.data ?? [], records: records.data ?? [], doctors: doctors.doctors ?? [] };
  }, []);

  const { data, error, loading, reload } = useApi(fetcher);

  const doctorById = useMemo(() => {
    const map = new Map<number, Doctor>();
    (data?.doctors ?? []).forEach((doctor) => map.set(doctor.id, doctor));
    return map;
  }, [data?.doctors]);

  const appointments = data?.appointments ?? [];
  const records = data?.records ?? [];

  const nextAppointment = useMemo(() => {
    const active = appointments.filter((item) => item.appointmentStatus !== 'canceld');
    const now = Date.now();
    const upcoming = active
      .filter((item) => new Date(item.dateTime).getTime() >= now)
      .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
    if (upcoming.length > 0) return upcoming[0];
    return active.slice().sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime())[0] ?? null;
  }, [appointments]);

  const pendingCount = appointments.filter((item) => item.appointmentStatus === 'pending').length;
  const completedCount = appointments.filter((item) => item.appointmentStatus === 'completed').length;
  const nextDoctor = nextAppointment ? doctorById.get(nextAppointment.doctor_id) : undefined;
  const firstName = (session?.name ?? 'there').split(' ')[0];

  return (
    <div>
      <PageHeader
        eyebrow="Patient dashboard"
        title={`Hello, ${firstName}`}
        description="Your appointments, prescriptions and doctor directory in one place."
        action={
          <Link href="/app/doctors" className="btn-primary">
            <CalendarPlus className="h-4 w-4" />
            Book an appointment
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
            <Stat label="Appointments" value={appointments.length} icon={<CalendarDays className="h-4 w-4" />} />
            <Stat label="Awaiting confirmation" value={pendingCount} icon={<Clock3 className="h-4 w-4" />} />
            <Stat label="Completed visits" value={completedCount} icon={<ClipboardList className="h-4 w-4" />} />
            <Stat label="Medical records" value={records.length} icon={<FileText className="h-4 w-4" />} />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h2 className="text-[15px] font-semibold">Next appointment</h2>
                <Link href="/app/appointments" className="text-[13px] font-semibold text-brand-700 hover:underline">
                  All appointments
                </Link>
              </div>

              {nextAppointment ? (
                <div className="px-5 py-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={nextDoctor?.profileImage} name={nextDoctor?.doctorName ?? 'Doctor'} size={44} />
                      <div>
                        <p className="text-[14px] font-semibold text-ink">
                          {nextDoctor ? `Dr. ${nextDoctor.doctorName}` : `Doctor #${nextAppointment.doctor_id}`}
                        </p>
                        <p className="text-[12px] text-slate-500">{nextDoctor?.specialization ?? 'Specialty unavailable'}</p>
                      </div>
                    </div>
                    <AppointmentStatusBadge status={nextAppointment.appointmentStatus} />
                  </div>

                  <dl className="mt-5 grid gap-4 sm:grid-cols-3">
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">When</dt>
                      <dd className="mt-1 text-[13px] font-medium text-ink">{formatCompactDateTime(nextAppointment.dateTime)}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Type</dt>
                      <dd className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink">
                        {nextAppointment.appointmenttype === 'video' ? <Video className="h-3.5 w-3.5 text-brand-600" /> : null}
                        {nextAppointment.appointmenttype === 'video' ? 'Video visit' : 'In person'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Reference</dt>
                      <dd className="mt-1 font-mono text-[12px] text-slate-600">#APT-{nextAppointment.id}</dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link href="/app/appointments" className="btn-secondary btn-sm">
                      Manage booking
                    </Link>
                    {nextAppointment.zoomLink ? (
                      <a href={nextAppointment.zoomLink} target="_blank" rel="noreferrer" className="btn-primary btn-sm">
                        <Video className="h-3.5 w-3.5" />
                        Join Zoom
                      </a>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="px-5 py-10 text-center">
                  <p className="text-[14px] font-semibold text-ink">No appointments yet</p>
                  <p className="mx-auto mt-1 max-w-sm text-[13px] text-slate-500">
                    Pick a doctor from the directory and request a slot. The clinic confirms it before it becomes final.
                  </p>
                  <Link href="/app/doctors" className="btn-primary btn-sm mt-4">
                    Find a doctor
                  </Link>
                </div>
              )}
            </Card>

            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h2 className="text-[15px] font-semibold">Recent records</h2>
                <Link href="/app/records" className="text-[13px] font-semibold text-brand-700 hover:underline">
                  View all
                </Link>
              </div>

              {records.length === 0 ? (
                <p className="px-5 py-8 text-center text-[13px] text-slate-500">
                  Prescriptions appear here after a doctor writes them for a confirmed visit.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {records.slice(0, 4).map((record) => (
                    <li key={record.id}>
                      <Link href={`/app/records/${record.id}`} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                          <FileText className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold text-ink">{record.diagnosis || 'Visit record'}</p>
                          <p className="truncate text-[12px] text-slate-500">
                            {record.doctorData?.doctorName ? `Dr. ${record.doctorData.doctorName}` : 'Doctor'}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-300" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Stethoscope className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[14px] font-semibold text-ink">{data?.doctors.length ?? 0} doctors available</p>
                <p className="text-[12px] text-slate-500">Filter by specialty and request the slot that suits you.</p>
              </div>
            </div>
            <Link href="/app/doctors" className="btn-secondary btn-sm">
              Browse doctors
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}
