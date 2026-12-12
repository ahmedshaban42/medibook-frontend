'use client';

import { useCallback, useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import { Alert, EmptyState, ErrorNote, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Textarea } from '@/components/ui/form';
import { Avatar, Card, Modal, PageHeader, Stars } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { addRating, deleteRating, listDoctorsForPatient, myAppointments, myRatings } from '@/lib/endpoints';
import type { Doctor } from '@/lib/types';
import { useT } from '@/i18n';

export default function PatientRatingsPage() {
  const t = useT();
  const fetcher = useCallback(async () => {
    const [doctors, appointments, ratings] = await Promise.all([
      listDoctorsForPatient().catch(() => ({ doctors: [] as Doctor[] })),
      myAppointments(),
      myRatings(),
    ]);
    return {
      doctors: doctors.doctors ?? [],
      appointments: appointments.data ?? [],
      ratings: ratings.ratings ?? [],
    };
  }, []);

  const { data, error, loading, reload } = useApi(fetcher);

  const now = Date.now();
  const eligibleDoctorIds = new Set(
    (data?.appointments ?? [])
      .filter(({ appointmentStatus, dateTime }) =>
        appointmentStatus === 'completed' ||
        (appointmentStatus === 'confirmed' && Date.parse(dateTime) < now),
      )
      .map(({ doctor_id }) => doctor_id),
  );

  const [target, setTarget] = useState<Doctor | null>(null);
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{ doctor: Doctor; ratingId: number } | null>(null);
  const [removeError, setRemoveError] = useState<unknown>(null);

  const ratingsByDoctor = useMemo(
    () => new Map((data?.ratings ?? []).map((item) => [item.doctor_id, item])),
    [data?.ratings],
  );

  const doctors = data?.doctors ?? [];
  const available = doctors.filter((doctor) => eligibleDoctorIds.has(doctor.id) || ratingsByDoctor.has(doctor.id));

  const submit = async () => {
    if (!target || !eligibleDoctorIds.has(target.id)) return;
    setBusy(true);
    setFormError(null);
    setNotice(null);
    try {
      await addRating(target.id, score, comment.trim());
      setNotice(t('Thanks — your rating for Dr. {name} was saved.', { name: target.doctorName }));
      setTarget(null);
      setComment('');
      setScore(5);
      reload();
    } catch (err) {
      setFormError(err);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!removeTarget || busy) return;
    setBusy(true);
    setRemoveError(null);
    setNotice(null);
    try {
      await deleteRating(removeTarget.ratingId);
      setNotice(t('Your rating for Dr. {name} was removed.', { name: removeTarget.doctor.doctorName }));
      setRemoveTarget(null);
      reload();
    } catch (err) {
      setRemoveError(err);
    } finally {
      setBusy(false);
    }
  };

  const renderDoctor = (doctor: Doctor) => {
    const myRating = ratingsByDoctor.get(doctor.id);
    const ratingId = myRating?.id;
    const myComment = myRating?.comment?.trim();
    const rated = ratingId !== undefined;
    return (
      <div key={doctor.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar src={doctor.profileImage} name={doctor.doctorName} size={40} />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-ink">{t('Dr. {name}', { name: doctor.doctorName })}</p>
            <p className="truncate text-[12px] text-slate-500">{t(doctor.specialization)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Stars value={doctor.averageRating} />
          {rated || eligibleDoctorIds.has(doctor.id) ? (
            <Button
              size="sm"
              variant={rated ? 'secondary' : 'primary'}
              disabled={busy}
              onClick={() => {
                if (ratingId !== undefined) {
                  setRemoveTarget({ doctor, ratingId });
                  setRemoveError(null);
                  return;
                }
                setTarget(doctor);
                setFormError(null);
                setScore(5);
                setComment('');
              }}
              icon={<Star className="h-3.5 w-3.5" />}
            >
              {rated ? t('Remove rating') : t('Rate')}
            </Button>
          ) : null}
        </div>
        {myComment ? (
          <div className="min-w-0 basis-full border-t border-slate-100 pt-2">
            <p className="text-[12px] font-medium text-slate-500">{t('Your comment')}</p>
            <p dir="auto" className="mt-0.5 whitespace-pre-wrap break-words text-left text-[13px] leading-relaxed text-slate-600 [unicode-bidi:plaintext]">
              {myComment}
            </p>
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div>
      <PageHeader
        eyebrow={t('Ratings')}
        title={t('Rate your doctors')}
        description={t("Rate a doctor after a completed visit or once the scheduled time of a confirmed appointment has passed. Ratings are public on the doctor's profile.")}
      />

      {notice ? (
        <Alert tone="success" className="mb-4">
          {notice}
        </Alert>
      ) : null}

      {loading ? (
        <SkeletonRows rows={3} />
      ) : error ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : available.length === 0 ? (
        <EmptyState
          icon={<Star className="h-5 w-5" />}
          title={t('No doctors to rate yet')}
          description={t('Doctors will appear here when you can rate them. Pending and cancelled appointments do not qualify.')}
        />
      ) : (
        <Card className="p-5">
          <h2 className="text-[15px] font-semibold">{t('Doctors you can rate and your existing ratings')}</h2>
          <div className="mt-4 space-y-2">{available.map(renderDoctor)}</div>
        </Card>
      )}

      <Modal
        open={Boolean(removeTarget)}
        onClose={() => { if (!busy) setRemoveTarget(null); }}
        title={removeTarget ? t('Remove your rating for Dr. {name}?', { name: removeTarget.doctor.doctorName }) : t('Remove rating')}
        description={t("Your rating and comment will no longer appear on the doctor's profile.")}
        footer={
          <>
            <Button variant="secondary" disabled={busy} onClick={() => setRemoveTarget(null)}>{t('Keep rating')}</Button>
            <Button variant="danger" onClick={remove} loading={busy}>{t('Remove rating')}</Button>
          </>
        }
      >
        <ErrorNote error={removeError} />
      </Modal>

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={target ? t('Rate Dr. {name}', { name: target.doctorName }) : t('Rate a doctor')}
        description={t("Your rating updates the doctor's average immediately.")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setTarget(null)}>{t('Cancel')}</Button>
            <Button onClick={submit} loading={busy}>{t('Submit rating')}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label={t('Score')}>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setScore(value)}
                  className="rounded-lg p-1 transition hover:scale-105"
                  aria-label={t('{n} stars', { n: value })}
                >
                  <Star className={`h-7 w-7 ${value <= score ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                </button>
              ))}
              <span className="ml-2 text-[13px] font-semibold text-slate-600">{score} / 5</span>
            </div>
          </Field>
          <Field label={t('Comment (optional)')} htmlFor="comment">
            <Textarea
              id="comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder={t('How was the visit?')}
              maxLength={500}
            />
          </Field>
          <ErrorNote error={formError} />
        </div>
      </Modal>
    </div>
  );
}