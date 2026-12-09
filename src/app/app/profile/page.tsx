'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, KeyRound, Mail, Save, Trash2, UserRound } from 'lucide-react';
import { Alert, ErrorNote } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/form';
import { Avatar, Card, PageHeader } from '@/components/ui/surface';
import { useAuth } from '@/lib/auth';
import {
  deleteCoverPicture,
  deleteProfilePicture,
  patientProfile,
  updatePatientPassword,
  updatePatientProfile,
  uploadCoverPicture,
  uploadProfilePicture,
} from '@/lib/endpoints';
import { useApi } from '@/lib/useApi';
import { BLOOD_TYPES } from '@/lib/constants';
import type { BloodType } from '@/lib/types';

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*])[A-Za-z\d@$!%*]{8,}$/;

export default function PatientProfilePage() {
  const router = useRouter();
  const { session, updateSession, logout } = useAuth();

  const [details, setDetails] = useState({ patientName: '', DOB: '', phone: '', bloodtype: '' as BloodType | '' });
  const [detailsBusy, setDetailsBusy] = useState(false);
  const [detailsError, setDetailsError] = useState<unknown>(null);
  const [detailsNotice, setDetailsNotice] = useState<string | null>(null);

  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailError, setEmailError] = useState<unknown>(null);
  const [emailNotice, setEmailNotice] = useState<string | null>(null);

  const [passwords, setPasswords] = useState({ oldpassword: '', newpassword: '', confirmpassword: '' });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<unknown>(null);
  const [passwordNotice, setPasswordNotice] = useState<string | null>(null);

  const [images, setImages] = useState<{ profile: string | null; cover: string | null }>({ profile: null, cover: null });
  const [imageBusy, setImageBusy] = useState<'profile' | 'cover' | null>(null);
  const [imageError, setImageError] = useState<unknown>(null);
  const [imageNotice, setImageNotice] = useState<string | null>(null);

  const saved = useApi(() => patientProfile(), []);
  const savedPatient = saved.data?.patient;

  useEffect(() => {
    if (!savedPatient) return;
    setDetails((current) => ({
      ...current,
      patientName: savedPatient.patientName ?? '',
      DOB: savedPatient.DOB ? savedPatient.DOB.slice(0, 10) : '',
      bloodtype: savedPatient.bloodtype ?? '',
    }));
    setImages({
      profile: savedPatient.profileImageUrl ?? null,
      cover: savedPatient.coverImageUrl ?? null,
    });
  }, [savedPatient]);

  const profileInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);

  const saveDetails = async (event: React.FormEvent) => {
    event.preventDefault();
    setDetailsBusy(true);
    setDetailsError(null);
    setDetailsNotice(null);
    try {
      await updatePatientProfile({
        ...(details.patientName ? { patientName: details.patientName.trim() } : {}),
        ...(details.DOB ? { DOB: details.DOB } : {}),
        ...(details.phone ? { phone: details.phone.trim() } : {}),
        ...(details.bloodtype ? { bloodtype: details.bloodtype as BloodType } : {}),
      });
      if (details.patientName) updateSession({ name: details.patientName.trim() });
      setDetailsNotice('Profile saved.');
    } catch (err) {
      setDetailsError(err);
    } finally {
      setDetailsBusy(false);
    }
  };

  const changeEmail = async (event: React.FormEvent) => {
    event.preventDefault();
    setEmailBusy(true);
    setEmailError(null);
    setEmailNotice(null);
    try {
      await updatePatientProfile({ newemail: newEmail.trim(), currentPassword: emailPassword });
      setEmailPassword('');
      setEmailNotice('Confirmation code sent. Enter it to activate the new address.');
    } catch (err) {
      setEmailError(err);
    } finally {
      setEmailBusy(false);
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
      await updatePatientPassword(passwords);
      setPasswordNotice('Password updated. The API revoked this session, so sign in again with the new password.');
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

  const uploadImage = async (kind: 'profile' | 'cover', file: File | undefined) => {
    if (!file) return;
    setImageBusy(kind);
    setImageError(null);
    setImageNotice(null);
    try {
      const result = kind === 'profile' ? await uploadProfilePicture('patient', file) : await uploadCoverPicture('patient', file);
      setImages((current) => ({
        ...current,
        [kind]: kind === 'profile' ? (result.patient?.profileImageUrl ?? null) : (result.patient?.coverImageUrl ?? null),
      }));
      setImageNotice(kind === 'profile' ? 'Profile picture updated.' : 'Cover picture updated.');
    } catch (err) {
      setImageError(err);
    } finally {
      setImageBusy(null);
    }
  };

  const removeImage = async (kind: 'profile' | 'cover') => {
    setImageBusy(kind);
    setImageError(null);
    setImageNotice(null);
    try {
      if (kind === 'profile') await deleteProfilePicture('patient');
      else await deleteCoverPicture('patient');
      setImages((current) => ({ ...current, [kind]: null }));
      setImageNotice('Picture removed.');
    } catch (err) {
      setImageError(err);
    } finally {
      setImageBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Account" title="Your profile" description="Keep your details current so the clinic can reach you." />

      <div className="space-y-4">
        <Card className="overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500">
            {images.cover ? <img src={images.cover} alt="Cover" className="h-full w-full object-cover" /> : null}
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-5">
            <div className="-mt-8 flex items-end gap-4">
              <Avatar src={images.profile} name={session?.name} size={72} className="ring-4 ring-surface" />
              <div className="pb-1">
                <p className="text-[15px] font-semibold text-ink">{session?.name}</p>
                <p className="text-[12px] text-slate-500">{session?.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                ref={profileInput}
                type="file"
                accept="image/jpeg"
                className="hidden"
                onChange={(event) => uploadImage('profile', event.target.files?.[0])}
              />
              <input
                ref={coverInput}
                type="file"
                accept="image/jpeg"
                className="hidden"
                onChange={(event) => uploadImage('cover', event.target.files?.[0])}
              />
              <Button
                variant="secondary"
                size="sm"
                loading={imageBusy === 'profile'}
                onClick={() => profileInput.current?.click()}
                icon={<Camera className="h-3.5 w-3.5" />}
              >
                Profile photo
              </Button>
              <Button
                variant="secondary"
                size="sm"
                loading={imageBusy === 'cover'}
                onClick={() => coverInput.current?.click()}
                icon={<ImagePlus className="h-3.5 w-3.5" />}
              >
                Cover photo
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeImage('profile')}
                icon={<Trash2 className="h-3.5 w-3.5" />}
                disabled={imageBusy !== null}
              >
                Remove
              </Button>
            </div>
          </div>
          {imageNotice ? (
            <div className="px-5 pb-4">
              <Alert tone="success">{imageNotice}</Alert>
            </div>
          ) : null}
          {imageError ? (
            <div className="px-5 pb-4">
              <ErrorNote error={imageError} />
            </div>
          ) : null}
          <p className="border-t border-slate-100 px-5 py-3 text-[12px] text-slate-500">
            Uploads must be JPEG. The API deletes the previous file when you replace it.
          </p>
        </Card>

        {saved.error ? (
          <Alert tone="warning" title="Could not load your saved details">
            The form below starts empty and sends only the fields you fill in. Your name and email above come from the session you signed in
            with.
          </Alert>
        ) : null}

        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold">
            <UserRound className="h-4 w-4 text-brand-600" />
            Personal details
          </h2>
          <form onSubmit={saveDetails} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="patientName">
                <Input
                  id="patientName"
                  value={details.patientName}
                  onChange={(event) => setDetails((current) => ({ ...current, patientName: event.target.value }))}
                  placeholder={session?.name ?? 'Your name'}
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
              <Field label="Phone" htmlFor="phone" hint="The API stores this value hashed, so it cannot be read back.">
                <Input
                  id="phone"
                  value={details.phone}
                  onChange={(event) => setDetails((current) => ({ ...current, phone: event.target.value }))}
                  placeholder="01094211506"
                />
              </Field>
              <Field label="Blood type" htmlFor="bloodtype">
                <Select
                  id="bloodtype"
                  value={details.bloodtype}
                  onChange={(event) => setDetails((current) => ({ ...current, bloodtype: event.target.value as BloodType }))}
                >
                  <option value="">Leave unchanged</option>
                  {BLOOD_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </Select>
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
            <Mail className="h-4 w-4 text-brand-600" />
            Email address
          </h2>
          <p className="mt-1 text-[13px] text-slate-500">
            Changing the email puts the account back into the unverified state until you confirm the new address with the code we send.
          </p>
          <form onSubmit={changeEmail} className="mt-4 space-y-4">
            <Field label="New email" htmlFor="newemail" hint="The API accepts .com addresses only.">
              <Input
                id="newemail"
                type="email"
                value={newEmail}
                onChange={(event) => setNewEmail(event.target.value)}
                placeholder="new@example.com"
                required
              />
            </Field>
            <Field label="Your current password" htmlFor="currentPassword" hint="Needed to confirm it is really you.">
              <Input
                id="currentPassword"
                type="password"
                value={emailPassword}
                onChange={(event) => setEmailPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </Field>
            {emailNotice ? (
              <Alert tone="success">
                {emailNotice}{' '}
                <a className="font-semibold underline" href={`/verify-email?email=${encodeURIComponent(newEmail.trim())}`}>
                  Enter the code
                </a>
              </Alert>
            ) : null}
            <ErrorNote error={emailError} />
            <Button type="submit" variant="secondary" loading={emailBusy}>
              Send confirmation code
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
              <Field label="New password" htmlFor="newpassword" hint="8+ characters, upper and lower case, a number, one of @ $ ! % *">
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