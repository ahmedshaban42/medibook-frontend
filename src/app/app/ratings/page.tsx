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

export default function PatientRatingsPage() {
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

  const visitedDoctorIds = useMemo(
    () => new Set((data?.appointments ?? []).map((appointment) => appointment.doctor_id)),
    [data?.appointments],
  );

  const doctors = data?.doctors ?? [];
  const mine = doctors.filter((doctor) => visitedDoctorIds.has(doctor.id));
  const others = doctors.filter((doctor) => !visitedDoctorIds.has(doctor.id));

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

  const submit = async () => {
    if (!target) return;
    setBusy(true);
    setFormError(null);
    setNotice(null);
    try {
      await addRating(target.id, score, comment.trim());
      setNotice(`Thanks — your rating for Dr. ${target.doctorName} was saved.`);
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
      setNotice(`Your rating for Dr. ${removeTarget.doctor.doctorName} was removed.`);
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
            <p className="truncate text-[13px] font-semibold text-ink">Dr. {doctor.doctorName}</p>
            <p className="truncate text-[12px] text-slate-500">{doctor.specialization}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Stars value={doctor.averageRating} />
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
            {rated ? 'Remove rating' : 'Rate'}
          </Button>
        </div>
        {myComment ? (
          <div className="min-w-0 basis-full border-t border-slate-100 pt-2">
            <p className="text-[12px] font-medium text-slate-500">Your comment</p>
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
        eyebrow="Ratings"
        title="Rate your doctors"
        description="One rating per doctor, from 1 to 5, with an optional comment. Ratings are public on the doctor's profile."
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
      ) : doctors.length === 0 ? (
        <EmptyState icon={<Star className="h-5 w-5" />} title="No doctors to rate yet" description="The directory is empty right now." />
      ) : (
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="text-[15px] font-semibold">Doctors you have seen</h2>
            <p className="mt-0.5 text-[13px] text-slate-500">Based on the appointments in your account.</p>
            <div className="mt-4 space-y-2">
              {mine.length === 0 ? <p className="text-[13px] text-slate-500">You have not booked a visit yet.</p> : mine.map(renderDoctor)}
            </div>
          </Card>

          {others.length ? (
            <Card className="p-5">
              <h2 className="text-[15px] font-semibold">Everyone else</h2>
              <p className="mt-0.5 text-[13px] text-slate-500">You can rate any doctor on MediBook.</p>
              <div className="mt-4 space-y-2">{others.map(renderDoctor)}</div>
            </Card>
          ) : null}
        </div>
      )}

      <Modal
        open={Boolean(removeTarget)}
        onClose={() => { if (!busy) setRemoveTarget(null); }}
        title={removeTarget ? `Remove your rating for Dr. ${removeTarget.doctor.doctorName}?` : 'Remove rating'}
        description="Your rating and comment will no longer appear on the doctor's profile."
        footer={
          <>
            <Button variant="secondary" disabled={busy} onClick={() => setRemoveTarget(null)}>
              Keep rating
            </Button>
            <Button variant="danger" onClick={remove} loading={busy}>
              Remove rating
            </Button>
          </>
        }
      >
        <ErrorNote error={removeError} />
      </Modal>

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={target ? `Rate Dr. ${target.doctorName}` : 'Rate a doctor'}
        description="Your rating updates the doctor's average immediately."
        footer={
          <>
            <Button variant="secondary" onClick={() => setTarget(null)}>
              Cancel
            </Button>
            <Button onClick={submit} loading={busy}>
              Submit rating
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Score">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setScore(value)}
                  className="rounded-lg p-1 transition hover:scale-105"
                  aria-label={`${value} stars`}
                >
                  <Star className={`h-7 w-7 ${value <= score ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                </button>
              ))}
              <span className="ml-2 text-[13px] font-semibold text-slate-600">{score} / 5</span>
            </div>
          </Field>
          <Field label="Comment (optional)" htmlFor="comment">
            <Textarea
              id="comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="How was the visit?"
              maxLength={500}
            />
          </Field>
          <ErrorNote error={formError} />
        </div>
      </Modal>
    </div>
  );
}