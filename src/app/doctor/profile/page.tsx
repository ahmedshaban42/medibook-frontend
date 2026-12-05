'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { KeyRound, Save, UserRound } from 'lucide-react';
import { Alert, ErrorNote } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Avatar, Card, PageHeader } from '@/components/ui/surface';
import { useAuth } from '@/lib/auth';
import { doctorProfile, updateDoctorPassword, updateDoctorProfile } from '@/lib/endpoints';
import { useApi } from '@/lib/useApi';

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*])[A-Za-z\d@$!%*]{8,}$/;

export default function DoctorProfilePage() {
  const router = useRouter();
  const { session, updateSession, logout } = useAuth();

  const [details, setDetails] = useState({ doctorName: '', phone: '', DOB: '', specialization: '', experienceYears: '' });
  const [detailsBusy, setDetailsBusy] = useState(false);
  const [detailsError, setDetailsError] = useState<unknown>(null);
  const [detailsNotice, setDetailsNotice] = useState<string | null>(null);

  const [passwords, setPasswords] = useState({ oldpassword: '', newpassword: '', confirmpassword: '' });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<unknown>(null);
  const [passwordNotice, setPasswordNotice] = useState<string | null>(null);

  const saved = useApi(() => doctorProfile(), []);
  const savedDoctor = saved.data?.doctor;

  useEffect(() => {
    if (!savedDoctor) return;
    setDetails({
      doctorName: savedDoctor.doctorName ?? '',
      phone: savedDoctor.phone ?? '',
      DOB: savedDoctor.DOB ? savedDoctor.DOB.slice(0, 10) : '',
      specialization: savedDoctor.specialization ?? '',
      experienceYears: savedDoctor.experienceYears != null ? String(savedDoctor.experienceYears) : '',
    });
  }, [savedDoctor]);

  const saveDetails = async (event: React.FormEvent) => {
    event.preventDefault();
    setDetailsBusy(true);
    setDetailsError(null);
    setDetailsNotice(null);
    try {
      await updateDoctorProfile({
        ...(details.doctorName ? { doctorName: details.doctorName.trim() } : {}),
        ...(details.phone ? { phone: details.phone.trim() } : {}),
        ...(details.DOB ? { DOB: details.DOB } : {}),
        ...(details.specialization ? { specialization: details.specialization.trim() } : {}),
        ...(details.experienceYears ? { experienceYears: Number(details.experienceYears) } : {}),
      });
      if (details.doctorName) updateSession({ name: details.doctorName.trim() });
      setDetailsNotice('Profile saved.');
    } catch (err) {
      setDetailsError(err);
    } finally {
      setDetailsBusy(false);
    }
  };

  const changePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordNotice(null);
    if (!PASSWORD_RULE.test(passwords.newpassword)) {
      setPasswordError(new Error('Password needs 8+ characters with an uppercase letter, a lowercase letter, a number and one of @ $ ! % *'));
      return;
    }
    if (passwords.newpassword !== passwords.confirmpassword) {
      setPasswordError(new Error('The two passwords do not match.'));
      return;
    }
    setPasswordBusy(true);
    try {
      await updateDoctorPassword(passwords);
      setPasswordNotice('Password updated. This session was revoked, so sign in again.');
      setTimeout(async () => {
        await logout(false);
        router.replace('/login');
      }, 1800);
    } catch (err) {
      setPasswordError(err);
    } finally {
      setPasswordBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow="Account" title="Doctor profile" description="Patients see this information in the directory." />

      <div className="space-y-4">
        <Card className="flex items-center gap-4 p-5">
          <Avatar name={session?.name} size={56} />
          <div>
            <p className="text-[15px] font-semibold text-ink">{session?.name}</p>
            <p className="text-[12px] text-slate-500">{session?.email}</p>
          </div>
        </Card>

        {saved.error ? (
          <Alert tone="warning" title="Could not load your saved details">
            The form below starts empty and sends only the fields you fill in. Photo uploads are not exposed for doctors by the API.
          </Alert>
        ) : null}

        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold">
            <UserRound className="h-4 w-4 text-brand-600" />
            Professional details
          </h2>
          <form onSubmit={saveDetails} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="doctorName">
                <Input
                  id="doctorName"
                  value={details.doctorName}
                  onChange={(event) => setDetails((current) => ({ ...current, doctorName: event.target.value }))}
                  placeholder={session?.name ?? 'Your name'}
                />
              </Field>
              <Field label="Specialization" htmlFor="specialization">
                <Input
                  id="specialization"
                  value={details.specialization}
                  onChange={(event) => setDetails((current) => ({ ...current, specialization: event.target.value }))}
                  placeholder="Cardiology"
                />
              </Field>
              <Field label="Years of experience" htmlFor="experienceYears">
                <Input
                  id="experienceYears"
                  type="number"
                  min={0}
                  max={50}
                  value={details.experienceYears}
                  onChange={(event) => setDetails((current) => ({ ...current, experienceYears: event.target.value }))}
                  placeholder="12"
                />
              </Field>
              <Field label="Phone" htmlFor="phone">
                <Input
                  id="phone"
                  value={details.phone}
                  onChange={(event) => setDetails((current) => ({ ...current, phone: event.target.value }))}
                  placeholder="01094211506"
                />
              </Field>
              <Field label="Date of birth" htmlFor="DOB">
                <Input
                  id="DOB"
                  type="date"
                  value={details.DOB}
                  onChange={(event) => setDetails((current) => ({ ...current, DOB: event.target.value }))}
                />
              </Field>
            </div>
            {detailsNotice ? <Alert tone="success">{detailsNotice}</Alert> : null}
            <ErrorNote error={detailsError} />
            <Button type="submit" loading={detailsBusy} icon={<Save className="h-4 w-4" />}>
              Save changes
            </Button>
          </form>
        </Card>

        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold">
            <KeyRound className="h-4 w-4 text-brand-600" />
            Password
          </h2>
          <form onSubmit={changePassword} className="mt-4 space-y-4">
            <Field label="Current password" htmlFor="oldpassword">
              <Input
                id="oldpassword"
                type="password"
                required
                autoComplete="current-password"
                value={passwords.oldpassword}
                onChange={(event) => setPasswords((current) => ({ ...current, oldpassword: event.target.value }))}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="New password" htmlFor="newpassword">
                <Input
                  id="newpassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={passwords.newpassword}
                  onChange={(event) => setPasswords((current) => ({ ...current, newpassword: event.target.value }))}
                />
              </Field>
              <Field label="Confirm new password" htmlFor="confirmpassword">
                <Input
                  id="confirmpassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={passwords.confirmpassword}
                  onChange={(event) => setPasswords((current) => ({ ...current, confirmpassword: event.target.value }))}
                />
              </Field>
            </div>
            {passwordNotice ? <Alert tone="success">{passwordNotice}</Alert> : null}
            <ErrorNote error={passwordError} />
            <Button type="submit" loading={passwordBusy}>
              Update password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
