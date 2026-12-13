'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CalendarPlus, Phone, Star } from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { Avatar, Card, PageHeader, Stars } from '@/components/ui/surface';
import { Alert, EmptyState, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { useApi } from '@/lib/useApi';
import { doctorRatings, listPublicDoctors } from '@/lib/endpoints';
import { formatDate } from '@/lib/format';
import type { Rating } from '@/lib/types';
import { useT } from '@/i18n';

export default function PublicDoctorProfilePage() {
  const t = useT();
  const params = useParams<{ id: string }>();
  const doctorId = Number(params?.id);

  const listFetcher = useCallback(() => listPublicDoctors(), []);
  const { data, error, loading, reload } = useApi(listFetcher);
  const doctor = (data?.doctor ?? []).find((item) => item.id === doctorId) ?? null;

  const [ratings, setRatings] = useState<Rating[]>([]);
  const [ratingsNote, setRatingsNote] = useState<string | null>(null);
  const [ratingsLoading, setRatingsLoading] = useState(true);

  useEffect(() => {
    if (!doctorId) return;
    let cancelled = false;
    setRatingsLoading(true);
    setRatingsNote(null);
    doctorRatings(doctorId)
      .then((result) => {
        if (!cancelled) setRatings(result.rating ?? []);
      })
      .catch(() => {
        // The API returns 200 with an empty list when the doctor has no reviews.
        if (!cancelled) {
          setRatings([]);
          setRatingsNote('Could not load reviews. Refresh the page to try again.');
        }
      })
      .finally(() => {
        if (!cancelled) setRatingsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [doctorId]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-page py-10">
        <div className="shell">
          <Link href="/doctors" className="mb-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-brand-700">
            <ArrowLeft className="rtl-flip h-3.5 w-3.5" />{t('All doctors')}</Link>

          {loading ? (
            <SkeletonRows rows={3} />
          ) : error ? (
            <LoadFailure error={error} onRetry={reload} />
          ) : !doctor ? (
            <EmptyState
              title={t('Doctor not found')}
              description={t('This profile may have been removed, or the link is out of date.')}
              action={
                <Link href="/doctors" className="btn-secondary btn-sm">{t('Back to the directory')}</Link>
              }
            />
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
              <div className="space-y-6">
                <Card className="overflow-hidden">
                  <div className="h-28 bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500" />
                  <div className="px-6 pb-6">
                    <div className="-mt-9 flex items-end gap-4">
                      <Avatar src={doctor.profileImage} name={doctor.doctorName} size={76} className="ring-4 ring-surface" />
                      <div className="pb-1">
                        <h1 className="text-xl font-bold text-ink">{t('Dr. {name}', { name: doctor.doctorName })}</h1>
                        <p className="text-[13px] text-slate-500">{t(doctor.specialization)}</p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-slate-600">
                      <Stars value={doctor.averageRating} />
                      <span>{t('{n} years of experience', { n: doctor.experienceYears })}</span>
                      {doctor.gender ? <span className="capitalize">{doctor.gender}</span> : null}
                    </div>

                    {doctor.phone ? (
                      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                        <div>
                          <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t('Phone')}</dt>
                          <dd className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-slate-700">
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            {doctor.phone}
                          </dd>
                        </div>
                      </dl>
                    ) : null}
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-semibold">{t('Patient reviews')}</h2>
                    {!ratingsLoading && !ratingsNote && <span className="text-[12px] text-slate-500">{t('{n} total', { n: ratings.length })}</span>}
                  </div>

                  {ratingsLoading ? (
                    <SkeletonRows rows={2} className="mt-4" />
                  ) : ratings.length === 0 ? (
                    <p className="mt-4 text-[13px] text-slate-500">{t(ratingsNote ?? 'No reviews yet.')}</p>
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {ratings.map((rating) => (
                        <li key={rating.id} className="rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {rating.rating} / 5
                            </span>
                            <span className="text-[12px] text-slate-400">{t('Verified visit')}</span>
                          </div>
                          {rating.comment ? <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{rating.comment}</p> : null}
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </div>

              <div className="space-y-4">
                <Card className="p-6">
                  <h2 className="text-[15px] font-semibold">{t('Book with Dr. {name}', { name: doctor.doctorName })}</h2>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{t('Sign in as a patient to request an appointment. Requests are reviewed by the clinic before they are confirmed.')}</p>
                  <Link href={`/login?next=${encodeURIComponent(`/app/book/${doctor.id}`)}`} className="btn-primary mt-5 w-full">
                    <CalendarPlus className="h-4 w-4" />{t('Sign in to book')}</Link>
                  <Link href="/register" className="btn-secondary mt-2 w-full">{t('New here? Create an account')}</Link>
                </Card>
                <Alert tone="info" title={t('How booking works')}>{t('Pick a slot between 8 AM and 7:30 PM on a future date. A doctor can take at most five appointments a day and never two within 30 minutes.')}</Alert>
              </div>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}