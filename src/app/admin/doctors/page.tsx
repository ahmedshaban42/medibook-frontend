'use client';

import { useCallback, useState } from 'react';
import { BadgeCheck, Plus, Stethoscope } from 'lucide-react';
import { Alert, ErrorNote, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/form';
import { Avatar, Card, PageHeader, Stars } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { confirmDoctorAccount, createDoctorAccount, listAdminDoctors, setDoctorStatus } from '@/lib/endpoints';
import { SPECIALIZATIONS } from '@/lib/constants';
import type { Gender } from '@/lib/types';
import { useT } from '@/i18n';

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*])[A-Za-z\d@$!%*]{8,}$/;

export default function AdminDoctorsPage() {
  const t = useT();
  const fetcher = useCallback(() => listAdminDoctors(), []);
  const { data, error, loading, reload } = useApi(fetcher);
  const doctors = data?.doctors ?? [];
  const [statusBusy, setStatusBusy] = useState<number | null>(null);
  const [statusError, setStatusError] = useState<unknown>(null);
  const [statusOverrides, setStatusOverrides] = useState<Record<number, boolean>>({});

  const toggleDoctorStatus = async (doctorId: number, name: string, isActive: boolean) => {
    if (statusBusy !== null) return;
    if (!isActive && !window.confirm(t('Deactivate {name}? They will lose access and patients will no longer be able to book them.', { name }))) return;
    setStatusError(null);
    setStatusBusy(doctorId);
    try {
      const { doctor } = await setDoctorStatus(doctorId, isActive);
      setStatusOverrides((current) => ({ ...current, [doctor.id]: doctor.isActive }));
    } catch (error) {
      setStatusError(error);
    } finally {
      setStatusBusy(null);
    }
  };

  const [form, setForm] = useState({
    doctorName: '',
    email: '',
    password: '',
    phone: '',
    specialization: SPECIALIZATIONS[0],
    experienceYears: '',
    DOB: '',
    gender: 'male' as Gender,
  });
  const [createBusy, setCreateBusy] = useState(false);
  const [createError, setCreateError] = useState<unknown>(null);
  const [createNotice, setCreateNotice] = useState<string | null>(null);

  const [otp, setOtp] = useState({ email: '', code: '' });
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [confirmError, setConfirmError] = useState<unknown>(null);
  const [confirmNotice, setConfirmNotice] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submitCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setCreateError(null);
    setCreateNotice(null);
    if (!PASSWORD_RULE.test(form.password)) {
      setCreateError(new Error(t('Password needs 8+ characters with an uppercase letter, a lowercase letter, a number and one of @ $ ! % *')));
      return;
    }
    setCreateBusy(true);
    try {
      await createDoctorAccount({
        doctorName: form.doctorName.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        specialization: form.specialization,
        experienceYears: Number(form.experienceYears),
        DOB: form.DOB,
        gender: form.gender,
      });
      setCreateNotice(t('Account created for {email}. A verification code was emailed to the doctor.', { email: form.email.trim() }));
      setOtp({ email: form.email.trim(), code: '' });
      setForm({ ...form, doctorName: '', email: '', password: '', phone: '', experienceYears: '', DOB: '' });
      reload();
    } catch (err) {
      setCreateError(err);
    } finally {
      setCreateBusy(false);
    }
  };

  const submitConfirm = async (event: React.FormEvent) => {
    event.preventDefault();
    setConfirmBusy(true);
    setConfirmError(null);
    setConfirmNotice(null);
    try {
      await confirmDoctorAccount(otp.email.trim(), otp.code.trim());
      setConfirmNotice(t('Doctor account verified. They can sign in now.'));
      setOtp({ email: '', code: '' });
      reload();
    } catch (err) {
      setConfirmError(err);
    } finally {
      setConfirmBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={t('Staff')}
        title={t('Doctors')}
        description={t('Create doctor accounts and activate them with the code the doctor receives by email.')}
      />

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold">
            <Plus className="h-4 w-4 text-brand-600" />{t('New doctor account')}</h2>
          <form onSubmit={submitCreate} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('Full name')} htmlFor="doctorName">
                <Input id="doctorName" required value={form.doctorName} onChange={set('doctorName')} placeholder={t('Salma Mansour')} />
              </Field>
              <Field label={t('Email')} htmlFor="email" hint={t('Any valid email address.')}>
                <Input id="email" type="email" required value={form.email} onChange={set('email')} placeholder={t('doctor@example.com')} />
              </Field>
              <Field label={t('Temporary password')} htmlFor="password" hint={t('8+ chars, upper and lower case, a number, one of @ $ ! % *')}>
                <Input id="password" type="password" required value={form.password} onChange={set('password')} autoComplete="new-password" />
              </Field>
              <Field label={t('Phone')} htmlFor="phone">
                <Input id="phone" required value={form.phone} onChange={set('phone')} placeholder="01094211506" />
              </Field>
              <Field label={t('Specialization')} htmlFor="specialization">
                <Select id="specialization" value={form.specialization} onChange={set('specialization')}>
                  {SPECIALIZATIONS.map((item) => (
                    <option key={item} value={item}>
                      {t(item)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t('Years of experience')} htmlFor="experienceYears">
                <Input
                  id="experienceYears"
                  type="number"
                  min={0}
                  max={50}
                  required
                  value={form.experienceYears}
                  onChange={set('experienceYears')}
                  placeholder="12"
                />
              </Field>
              <Field label={t('Date of birth')} htmlFor="DOB">
                <Input id="DOB" type="date" required value={form.DOB} onChange={set('DOB')} />
              </Field>
              <Field label={t('Gender')} htmlFor="gender">
                <Select id="gender" value={form.gender} onChange={set('gender')}>
                  <option value="male">{t('Male')}</option>
                  <option value="female">{t('Female')}</option>
                </Select>
              </Field>
            </div>

            {createNotice ? <Alert tone="success">{createNotice}</Alert> : null}
            <ErrorNote error={createError} />
            <Button type="submit" loading={createBusy}>{t('Create account')}</Button>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="flex items-center gap-2 text-[15px] font-semibold">
              <BadgeCheck className="h-4 w-4 text-brand-600" />{t('Activate with the emailed code')}</h2>
            <p className="mt-1 text-[13px] text-slate-500">{t('The doctor reads the six-digit code to you, or forwards the email.')}</p>
            <form onSubmit={submitConfirm} className="mt-4 space-y-4">
              <Field label={t('Doctor email')} htmlFor="otp-email">
                <Input
                  id="otp-email"
                  type="email"
                  required
                  value={otp.email}
                  onChange={(event) => setOtp((current) => ({ ...current, email: event.target.value }))}
                  placeholder={t('doctor@example.com')}
                />
              </Field>
              <Field label={t('Code')} htmlFor="otp-code">
                <Input
                  id="otp-code"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={otp.code}
                  onChange={(event) => setOtp((current) => ({ ...current, code: event.target.value.replace(/\D/g, '') }))}
                  placeholder="123456"
                  className="text-center text-lg font-semibold tracking-[0.4em]"
                />
              </Field>
              {confirmNotice ? <Alert tone="success">{confirmNotice}</Alert> : null}
              <ErrorNote error={confirmError} />
              <Button type="submit" variant="secondary" loading={confirmBusy}>{t('Verify account')}</Button>
            </form>
          </Card>
        </div>
      </div>

      <Card className="mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold">
            <Stethoscope className="h-4 w-4 text-brand-600" />{t('Registered doctors')}</h2>
          <span className="text-[12px] text-slate-500">{t('{n} total', { n: doctors.length })}</span>
        </div>
        {loading ? (
          <div className="p-5">
            <SkeletonRows rows={3} />
          </div>
        ) : error ? (
          <div className="p-5">
            <LoadFailure error={error} onRetry={reload} />
          </div>
        ) : doctors.length === 0 ? (
          <p className="px-5 py-8 text-center text-[13px] text-slate-500">{t('No doctor accounts yet.')}</p>
        ) : (
          <>
          {statusError ? <div className="px-5 pt-4"><ErrorNote error={statusError} /></div> : null}
          <ul className="divide-y divide-slate-100">
            {doctors.map((doctor) => {
              const isActive = statusOverrides[doctor.id] ?? doctor.isActive;
              return (
              <li key={doctor.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar src={doctor.profileImage} name={doctor.doctorName} size={36} />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-ink">{t('Dr. {name}', { name: doctor.doctorName })}</p>
                    <p className="truncate text-[12px] text-slate-500">
                      {t(doctor.specialization)} · {doctor.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-[12px] text-slate-500">
                  <span>{t('{n} yrs', { n: doctor.experienceYears })}</span>
                  <Stars value={doctor.averageRating} />
                  <span>{t(isActive ? 'Doctor active' : 'Doctor inactive')}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant={isActive ? 'danger' : 'secondary'}
                    loading={statusBusy === doctor.id}
                    disabled={statusBusy !== null}
                    onClick={() => toggleDoctorStatus(doctor.id, doctor.doctorName, !isActive)}
                  >
                    {t(isActive ? 'Deactivate doctor' : 'Reactivate doctor')}
                  </Button>
                </div>
              </li>
              );
            })}
          </ul>
          </>
        )}
      </Card>
    </div>
  );
}
