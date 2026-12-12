'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthShell } from '@/components/layout/auth-shell';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { ErrorNote } from '@/components/ui/feedback';
import { forgotPassword } from '@/lib/endpoints';
import { useT } from '@/i18n';

export default function ForgotPasswordPage() {
  const t = useT();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await forgotPassword(email.trim());
      router.push(`/reset-password?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title={t('Reset your password')}
      subtitle={t('We send a one-time code to your email address. Enter it on the next screen with your new password.')}
      footer={
        <>{t('Remembered it?')}{' '}
          <Link href="/login" className="font-semibold text-brand-700 hover:underline">{t('Back to sign in')}</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('Email')} htmlFor="email">
          <Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t('you@example.com')} />
        </Field>
        <ErrorNote error={error} />
        <Button type="submit" loading={submitting} className="w-full">{t('Send the code')}</Button>
      </form>
    </AuthShell>
  );
}
