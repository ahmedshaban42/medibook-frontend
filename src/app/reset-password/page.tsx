'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { AuthShell } from '@/components/layout/auth-shell';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Alert, ErrorNote } from '@/components/ui/feedback';
import { resetPassword } from '@/lib/endpoints';
import { useT } from '@/i18n';

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*])[A-Za-z\d@$!%*]{8,}$/;

function ResetForm() {
  const t = useT();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({
    email: searchParams.get('email') ?? '',
    otp: '',
    newpassword: '',
    confirmpassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLocalError(null);
    if (!PASSWORD_RULE.test(form.newpassword)) {
      setLocalError(t('Password needs 8+ characters with an uppercase letter, a lowercase letter, a number and one of @ $ ! % *'));
      return;
    }
    if (form.newpassword !== form.confirmpassword) {
      setLocalError(t('The two passwords do not match.'));
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword({
        email: form.email.trim(),
        otp: form.otp.trim(),
        newpassword: form.newpassword,
        confirmpassword: form.confirmpassword,
      });
      setDone(true);
      setTimeout(() => router.push('/login'), 1500);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <AuthShell title={t('Password updated')} subtitle={t('You can sign in with the new password.')}>
        <Alert tone="success">{t('Taking you to the sign-in page…')}</Alert>
        <Link href="/login" className="btn-primary mt-5 w-full">{t('Sign in')}</Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={t('Choose a new password')}
      subtitle={t('Paste the code from your email and pick a new password.')}
      footer={
        <Link href="/forgot-password" className="font-semibold text-brand-700 hover:underline">{t('Send a new code')}</Link>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('Email')} htmlFor="email">
          <Input id="email" type="email" required value={form.email} onChange={set('email')} />
        </Field>
        <Field label={t('Code from the email')} htmlFor="otp">
          <Input
            id="otp"
            required
            inputMode="numeric"
            maxLength={6}
            value={form.otp}
            onChange={(event) => setForm((current) => ({ ...current, otp: event.target.value.replace(/\D/g, '') }))}
            placeholder="123456"
            className="text-center text-lg font-semibold tracking-[0.5em]"
          />
        </Field>
        <Field label={t('New password')} htmlFor="newpassword" hint={t('8+ characters, upper and lower case, a number, and one of @ $ ! % *')}>
          <Input id="newpassword" type="password" required value={form.newpassword} onChange={set('newpassword')} autoComplete="new-password" />
        </Field>
        <Field label={t('Confirm new password')} htmlFor="confirmpassword">
          <Input
            id="confirmpassword"
            type="password"
            required
            value={form.confirmpassword}
            onChange={set('confirmpassword')}
            autoComplete="new-password"
          />
        </Field>

        {localError ? <Alert tone="error">{localError}</Alert> : null}
        <ErrorNote error={error} />

        <Button type="submit" loading={submitting} className="w-full">{t('Update password')}</Button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-page" />}>
      <ResetForm />
    </Suspense>
  );
}
