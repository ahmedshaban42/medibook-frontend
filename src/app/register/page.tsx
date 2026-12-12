'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthShell } from '@/components/layout/auth-shell';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/form';
import { Alert, ErrorNote } from '@/components/ui/feedback';
import { signUp } from '@/lib/endpoints';
import { BLOOD_TYPES } from '@/lib/constants';
import type { BloodType, Gender } from '@/lib/types';
import { useT } from '@/i18n';

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*])[A-Za-z\d@$!%*]{8,}$/;

export default function RegisterPage() {
  const t = useT();
  const router = useRouter();
  const [form, setForm] = useState({
    patientName: '',
    email: '',
    DOB: '',
    gender: 'male' as Gender,
    phone: '',
    bloodtype: 'O+' as BloodType,
    password: '',
    confirm: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLocalError(null);
    setError(null);

    if (!PASSWORD_RULE.test(form.password)) {
      setLocalError(t('Password needs 8+ characters with an uppercase letter, a lowercase letter, a number and one of @ $ ! % *'));
      return;
    }
    if (form.password !== form.confirm) {
      setLocalError(t('The two passwords do not match.'));
      return;
    }

    setSubmitting(true);
    try {
      await signUp({
        patientName: form.patientName.trim(),
        email: form.email.trim(),
        DOB: form.DOB,
        gender: form.gender,
        phone: form.phone.trim(),
        bloodtype: form.bloodtype,
        password: form.password,
      });
      router.push(`/verify-email?email=${encodeURIComponent(form.email.trim())}`);
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      wide
      title={t('Create your patient account')}
      subtitle={t('We email you a six-digit code to confirm the address before you can sign in.')}
      footer={
        <>{t('Already registered?')}{' '}
          <Link href="/login" className="font-semibold text-brand-700 hover:underline">{t('Sign in')}</Link>
        </>
      }
    >
      <Alert tone="warning" className="mb-4" title={t('Demo project')}>{t('This is a portfolio demo. Please do not enter real medical or personal data.')}</Alert>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('Full name')} htmlFor="patientName">
            <Input id="patientName" required value={form.patientName} onChange={set('patientName')} placeholder={t('Ahmed Shaban')} />
          </Field>
          <Field label={t('Email')} htmlFor="email">
            <Input id="email" type="email" required value={form.email} onChange={set('email')} placeholder={t('you@example.com')} />
          </Field>
          <Field label={t('Date of birth')} htmlFor="DOB">
            <Input id="DOB" type="date" required max={new Date().toISOString().slice(0, 10)} value={form.DOB} onChange={set('DOB')} />
          </Field>
          <Field label={t('Phone')} htmlFor="phone">
            <Input id="phone" required value={form.phone} onChange={set('phone')} placeholder="01094211506" />
          </Field>
          <Field label={t('Gender')} htmlFor="gender">
            <Select id="gender" value={form.gender} onChange={set('gender')}>
              <option value="male">{t('Male')}</option>
              <option value="female">{t('Female')}</option>
            </Select>
          </Field>
          <Field label={t('Blood type')} htmlFor="bloodtype">
            <Select id="bloodtype" value={form.bloodtype} onChange={set('bloodtype')}>
              {BLOOD_TYPES.map((type) => (
                <option key={type} value={type}>
                  {t(type)}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label={t('Password')}
            htmlFor="password"
            hint={t('8+ characters, upper and lower case, a number, and one of @ $ ! % *')}
          >
            <Input id="password" type="password" required value={form.password} onChange={set('password')} autoComplete="new-password" />
          </Field>
          <Field label={t('Confirm password')} htmlFor="confirm">
            <Input id="confirm" type="password" required value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
          </Field>
        </div>

        {localError ? <Alert tone="error">{localError}</Alert> : null}
        <ErrorNote error={error} />

        <Button type="submit" loading={submitting} className="w-full">{t('Create account')}</Button>
        <p className="text-center text-[12px] leading-relaxed text-slate-500">{t('By creating an account you agree that MediBook stores the details you enter here so clinic staff can reach you about appointments.')}</p>
      </form>
    </AuthShell>
  );
}
