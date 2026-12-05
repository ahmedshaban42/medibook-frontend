'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { MailCheck } from 'lucide-react';
import { AuthShell } from '@/components/layout/auth-shell';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Alert, ErrorNote } from '@/components/ui/feedback';
import { confirmPatientEmail, resendPatientOtp } from '@/lib/endpoints';

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get('email') ?? '';

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await confirmPatientEmail(email.trim(), otp.trim());
      setDone(true);
      setTimeout(() => router.push('/login'), 1600);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    setResending(true);
    setError(null);
    setNotice(null);
    try {
      await resendPatientOtp(email.trim());
      setNotice('A new code is on its way. It stays valid for five minutes.');
      setCooldown(60);
    } catch (err) {
      setError(err);
    } finally {
      setResending(false);
    }
  };

  if (done) {
    return (
      <AuthShell title="Email confirmed" subtitle="Your account is active.">
        <Alert tone="success" title="You are all set">
          Taking you to the sign-in page…
        </Alert>
        <Link href="/login" className="btn-primary mt-5 w-full">
          Sign in now
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Confirm your email"
      subtitle="Enter the six-digit code we sent you. Codes expire ten minutes after they are issued."
      footer={
        <>
          Wrong address?{' '}
          <Link href="/register" className="font-semibold text-brand-700 hover:underline">
            Start again
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" htmlFor="email">
          <Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        </Field>
        <Field label="Six-digit code" htmlFor="otp">
          <Input
            id="otp"
            required
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))}
            placeholder="123456"
            className="text-center text-lg font-semibold tracking-[0.5em]"
          />
        </Field>

        {notice ? <Alert tone="success">{notice}</Alert> : null}
        <ErrorNote error={error} />

        <Button type="submit" loading={submitting} className="w-full" icon={<MailCheck className="h-4 w-4" />}>
          Confirm email
        </Button>
      </form>

      <Button variant="secondary" className="mt-3 w-full" onClick={resend} loading={resending} disabled={cooldown > 0}>
        {cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend the code'}
      </Button>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-page" />}>
      <VerifyForm />
    </Suspense>
  );
}
