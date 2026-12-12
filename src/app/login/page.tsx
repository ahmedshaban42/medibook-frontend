'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Stethoscope, UserRound } from 'lucide-react';
import { AuthShell } from '@/components/layout/auth-shell';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Alert, ErrorNote } from '@/components/ui/feedback';
import { useAuth } from '@/lib/auth';
import { ROLE_HOME } from '@/lib/session';
import { cn } from '@/lib/format';
import type { Role } from '@/lib/types';
import { useT } from '@/i18n';

const ROLES: Array<{ value: Role; label: string; icon: React.ReactNode; hint: string }> = [
  { value: 'patient', label: 'Patient', icon: <UserRound className="h-4 w-4" />, hint: 'Email and password you signed up with.' },
  { value: 'doctor', label: 'Doctor', icon: <Stethoscope className="h-4 w-4" />, hint: 'Your clinic created this account for you.' },
  { value: 'admin', label: 'Admin', icon: <ShieldCheck className="h-4 w-4" />, hint: 'Clinic staff account.' },
];

function LoginForm() {
  const t = useT();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, session, ready } = useAuth();

  const initialRole = (searchParams.get('role') as Role | null) ?? 'patient';
  const nextParam = searchParams.get('next');
  const expired = searchParams.get('expired') === '1';

  const [role, setRole] = useState<Role>(ROLES.some((item) => item.value === initialRole) ? initialRole : 'patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (!ready || !session) return;
    router.replace(ROLE_HOME[session.role]);
  }, [ready, session, router]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const next = await login(role, email.trim(), password);
      const target = nextParam && nextParam.startsWith('/') ? nextParam : ROLE_HOME[next.role];
      router.replace(target);
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title={t('Welcome back')}
      subtitle={t('Sign in to your MediBook workspace.')}
      footer={
        <>{t('New patient?')}{' '}
          <Link href="/register" className="font-semibold text-brand-700 hover:underline">{t('Create an account')}</Link>
        </>
      }
    >
      {expired ? (
        <Alert tone="warning" className="mb-5" title={t('Your session ended')}>{t('Sign in again to continue where you left off.')}</Alert>
      ) : null}

      <div className="mb-6 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
        {ROLES.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setRole(item.value)}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[13px] font-semibold transition',
              role === item.value ? 'bg-surface text-ink shadow-sm' : 'text-slate-500 hover:text-ink',
            )}
          >
            {item.icon}
            {t(item.label)}
          </button>
        ))}
      </div>

      <p className="mb-5 text-[12px] text-slate-500">{t(ROLES.find((item) => item.value === role)?.hint ?? '')}</p>

      <form onSubmit={submit} className="space-y-4">
        <Field label={t('Email')} htmlFor="email">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t('you@example.com')}
              className="pl-9"
            />
          </div>
        </Field>

        <Field label={t('Password')} htmlFor="password">
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t('Your password')}
              className="pl-9 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:bg-slate-100"
              aria-label={showPassword ? t('Hide password') : t('Show password')}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        <ErrorNote error={error} />

        <Button type="submit" loading={submitting} className="w-full">{t('Sign in')}</Button>
      </form>

      <div className="mt-4 flex items-center justify-between text-[13px]">
        <Link href="/forgot-password" className="font-medium text-slate-600 hover:text-brand-700">{t('Forgot your password?')}</Link>
        <Link href="/doctors" className="font-medium text-slate-600 hover:text-brand-700">{t('Browse doctors')}</Link>
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-page" />}>
      <LoginForm />
    </Suspense>
  );
}
