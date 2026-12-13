'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarCheck2, CheckCircle2, Clock, Globe2, Video } from 'lucide-react';
import { Alert, ErrorNote, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/form';
import { Avatar, Card, PageHeader, Stars } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { bookAppointment, listDoctorsForPatient } from '@/lib/endpoints';
import { cairoDateInputValue, formatDate, localTimeZone, shiftDateInputValue, toApiDateTime, zonedDateTimeToDate } from '@/lib/format';
import { BOOKING_CLOSE_HOUR, BOOKING_OPEN_HOUR } from '@/lib/constants';
import type { AppointmentKind } from '@/lib/types';
import { useT } from '@/i18n';

const SLOTS: string[] = (() => {
  const slots: string[] = [];
  for (let hour = BOOKING_OPEN_HOUR; hour < BOOKING_CLOSE_HOUR; hour += 1) {
    slots.push(`${String(hour).padStart(2, '0')}:00`);
    slots.push(`${String(hour).padStart(2, '0')}:30`);
  }
  return slots;
})();

const ZONES = [
  'Africa/Cairo',
  'Asia/Riyadh',
  'Asia/Dubai',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Asia/Kolkata',
];

export default function BookAppointmentPage() {
  const t = useT();
  const params = useParams<{ doctorId: string }>();
  const doctorId = Number(params?.doctorId);

  const fetcher = useCallback(() => listDoctorsForPatient(), []);
  const { data, error, loading, reload } = useApi(fetcher);
  const doctor = (data?.doctors ?? []).find((item) => item.id === doctorId) ?? null;

  const [now, setNow] = useState(() => Date.now());
  const [date, setDate] = useState(() => shiftDateInputValue(cairoDateInputValue(), 1));
  const [time, setTime] = useState('10:00');
  const [zone, setZone] = useState(localTimeZone());
  const [kind, setKind] = useState<AppointmentKind>('in_person');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<unknown>(null);
  const [result, setResult] = useState<{ localTime: string; cairoTime: string; zoomLink?: string | null } | null>(null);

  // The clinic day is Cairo's, so the earliest bookable date is Cairo's today, not the visitor's.
  const cairoToday = cairoDateInputValue(new Date(now));

  const pastSlots = useMemo(
    () => new Set(SLOTS.filter((slot) => zonedDateTimeToDate(date, slot, zone).getTime() <= now)),
    [date, zone, now],
  );
  const firstOpenSlot = SLOTS.find((slot) => !pastSlots.has(slot));

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (pastSlots.has(time) && firstOpenSlot) setTime(firstOpenSlot);
  }, [pastSlots, time, firstOpenSlot]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (pastSlots.has(time)) {
      setFormError(new Error(t('That time has already passed. Pick a later slot.')));
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const response = await bookAppointment({
        doctor_id: doctorId,
        dateTime: toApiDateTime(date, time),
        timezone: zone,
        appointmenttype: kind,
      });
      setResult({ localTime: response.localTime, cairoTime: response.cairoTime, zoomLink: response.zoomLink });
    } catch (err) {
      setFormError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonRows rows={3} />
      </div>
    );
  }

  if (error) {
    return <LoadFailure error={error} onRetry={reload} />;
  }

  if (!doctor) {
    return (
      <Card className="p-8 text-center">
        <p className="text-[14px] font-semibold text-ink">{t('This doctor is no longer listed')}</p>
        <p className="mt-1 text-[13px] text-slate-500">{t('Pick another specialist from the directory.')}</p>
        <Link href="/app/doctors" className="btn-primary btn-sm mt-4">{t('Back to doctors')}</Link>
      </Card>
    );
  }

  if (result) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="overflow-hidden">
          <div className="bg-brand-700 px-6 py-8 text-center text-white">
            <CheckCircle2 className="mx-auto h-10 w-10" />
            <h1 className="mt-3 text-xl font-bold">{t('Appointment requested')}</h1>
            <p className="mt-1 text-[13px] text-brand-100">{t('The clinic will confirm it shortly. You will get an email either way.')}</p>
          </div>
          <div className="space-y-3 px-6 py-5 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">{t('Your time')}</span>
              <span className="font-semibold text-ink">{result.localTime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">{t('Clinic time')}</span>
              <span className="font-semibold text-ink">{result.cairoTime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">{t('Doctor')}</span>
              <span className="font-semibold text-ink">{t('Dr. {name}', { name: doctor.doctorName })}</span>
            </div>
            {result.zoomLink ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">{t('Zoom')}</span>
                <a href={result.zoomLink} target="_blank" rel="noreferrer" className="truncate font-semibold text-brand-700 hover:underline">{t('Join link')}</a>
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2 border-t border-slate-100 px-6 py-4">
            <Link href="/app/appointments" className="btn-primary btn-sm">{t('View my appointments')}</Link>
            <Link href="/app/doctors" className="btn-secondary btn-sm">{t('Book another')}</Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <Link href="/app/doctors" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-brand-700">
        <ArrowLeft className="rtl-flip h-3.5 w-3.5" />{t('All doctors')}</Link>

      <PageHeader eyebrow={t('New appointment')} title={t('Book with Dr. {name}', { name: doctor.doctorName })} description={t(doctor.specialization)} />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-6">
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('Date')} htmlFor="date" hint={t('Today or later, Cairo time.')}>
                <Input
                  id="date"
                  type="date"
                  required
                  min={cairoToday}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </Field>
              <Field label={t('Time')} htmlFor="time" hint={t('The hours below use your selected timezone. Pick a time that falls between 8:00 AM and 7:30 PM in Cairo.') }>
                <Select id="time" value={time} onChange={(event) => setTime(event.target.value)}>
                  {SLOTS.map((slot) => (
                    <option key={slot} value={slot} disabled={pastSlots.has(slot)}>
                      {pastSlots.has(slot) ? t('{time} (passed)', { time: slot }) : slot}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            {firstOpenSlot ? null : (
              <Alert tone="warning">{t('No slots are left today. Pick another day.')}</Alert>
            )}

            <Field label={t('Your timezone')} htmlFor="zone" hint={t('The clinic stores the appointment in Cairo time; you see it in yours.')}>
              <Select id="zone" value={zone} onChange={(event) => setZone(event.target.value)}>
                {Array.from(new Set([localTimeZone(), ...ZONES])).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </Field>

            <fieldset>
              <legend className="label">{t('Visit type')}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { value: 'in_person' as AppointmentKind, title: 'In person', body: 'Visit the clinic.', icon: <Clock className="h-4 w-4" /> },
                  { value: 'video' as AppointmentKind, title: 'Video visit', body: 'A Zoom link is created.', icon: <Video className="h-4 w-4" /> },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                      kind === option.value ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/15' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="kind"
                      className="mt-1 accent-brand-700"
                      checked={kind === option.value}
                      onChange={() => setKind(option.value)}
                    />
                    <span>
                      <span className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                        {option.icon}
                        {t(option.title)}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-slate-500">{t(option.body)}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <ErrorNote error={formError} />

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
              <Button type="submit" loading={submitting} disabled={pastSlots.has(time)} icon={<CalendarCheck2 className="h-4 w-4" />}>{t('Request appointment')}</Button>
              <p className="text-[12px] text-slate-500">
                {formatDate(date)} · {time} · {zone}
              </p>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <Avatar src={doctor.profileImage} name={doctor.doctorName} size={52} />
              <div>
                <p className="text-[14px] font-semibold text-ink">{t('Dr. {name}', { name: doctor.doctorName })}</p>
                <p className="text-[12px] text-slate-500">{t(doctor.specialization)}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-slate-500">
              <Stars value={doctor.averageRating} />
              <span>{t('{n} yrs', { n: doctor.experienceYears })}</span>
            </div>
          </Card>

          <Alert tone="info" title={t('What happens next')} >
            <ul className="mt-1 space-y-1.5">
              <li>{t('Your request is saved as pending.')}</li>
              <li>{t('An administrator confirms or cancels it.')}</li>
              <li>{t('You can reschedule or cancel any time before the visit.')}</li>
            </ul>
          </Alert>

          <Alert tone="warning" title={t('One booking per doctor per day')}>{t('You can book the same doctor once per day, Cairo time. To move an existing appointment, reschedule it instead.')}</Alert>
        </div>
      </div>
    </div>
  );
}
