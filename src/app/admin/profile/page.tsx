'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Trash2 } from 'lucide-react';
import { Alert, ErrorNote } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Avatar, Card, PageHeader } from '@/components/ui/surface';
import { useAuth } from '@/lib/auth';
import { adminProfile, deleteCoverPicture, deleteProfilePicture, uploadCoverPicture, uploadProfilePicture } from '@/lib/endpoints';
import { useApi } from '@/lib/useApi';
import { useT } from '@/i18n';

export default function AdminProfilePage() {
  const t = useT();
  const { session } = useAuth();
  const [images, setImages] = useState<{ profile: string | null; cover: string | null }>({ profile: null, cover: null });
  const [busy, setBusy] = useState<'profile' | 'cover' | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const saved = useApi(() => adminProfile(), []);
  const savedAdmin = saved.data?.admin;

  useEffect(() => {
    if (!savedAdmin) return;
    setImages({
      profile: savedAdmin.profileImageUrl ?? null,
      cover: savedAdmin.coverImageUrl ?? null,
    });
  }, [savedAdmin]);

  const profileInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);

  const upload = async (kind: 'profile' | 'cover', file: File | undefined) => {
    if (!file) return;
    setBusy(kind);
    setError(null);
    setNotice(null);
    try {
      const result = kind === 'profile' ? await uploadProfilePicture('admin', file) : await uploadCoverPicture('admin', file);
      const payload = (result as { updateAdmin?: { profileImageUrl?: string | null; coverImageUrl?: string | null } }).updateAdmin;
      setImages((current) => ({
        ...current,
        [kind]: kind === 'profile' ? (payload?.profileImageUrl ?? null) : (payload?.coverImageUrl ?? null),
      }));
      setNotice(kind === 'profile' ? t('Profile picture updated.') : t('Cover picture updated.'));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(null);
    }
  };

  const remove = async (kind: 'profile' | 'cover') => {
    setBusy(kind);
    setError(null);
    setNotice(null);
    try {
      if (kind === 'profile') await deleteProfilePicture('admin');
      else await deleteCoverPicture('admin');
      setImages((current) => ({ ...current, [kind]: null }));
      setNotice(t('Picture removed.'));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow={t('Account')} title={t('Administrator')} description={t('Clinic staff account used to review bookings and manage doctors.')} />

      <Card className="overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-panel to-brand-800">
          {images.cover ? <img src={images.cover} alt={t('Cover')} className="h-full w-full object-cover" /> : null}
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
              onChange={(event) => upload('profile', event.target.files?.[0])}
            />
            <input
              ref={coverInput}
              type="file"
              accept="image/jpeg"
              className="hidden"
              onChange={(event) => upload('cover', event.target.files?.[0])}
            />
            <Button
              variant="secondary"
              size="sm"
              loading={busy === 'profile'}
              onClick={() => profileInput.current?.click()}
              icon={<Camera className="h-3.5 w-3.5" />}
            >{t('Profile photo')}</Button>
            <Button
              variant="secondary"
              size="sm"
              loading={busy === 'cover'}
              onClick={() => coverInput.current?.click()}
              icon={<ImagePlus className="h-3.5 w-3.5" />}
            >{t('Cover photo')}</Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy !== null}
              onClick={() => remove('profile')}
              icon={<Trash2 className="h-3.5 w-3.5" />}
            >{t('Remove')}</Button>
          </div>
        </div>
        {notice ? (
          <div className="px-5 pb-4">
            <Alert tone="success">{notice}</Alert>
          </div>
        ) : null}
        {error ? (
          <div className="px-5 pb-4">
            <ErrorNote error={error} />
          </div>
        ) : null}
      </Card>

      <Alert tone="info" className="mt-4" title={t('What the API allows')}>{t('Admin accounts can only change their pictures. There is no endpoint for editing an admin name, phone or password, so those fields are not shown here.')}</Alert>
    </div>
  );
}
