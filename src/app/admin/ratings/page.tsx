'use client';

import { useCallback, useMemo, useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { Alert, EmptyState, ErrorNote, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Card, PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { allRatings, deleteRating } from '@/lib/endpoints';
import type { Rating } from '@/lib/types';
import { useT } from '@/i18n';

export default function AdminRatingsPage() {
  const t = useT();
  const fetcher = useCallback(() => allRatings(), []);
  const { data, error, loading, reload } = useApi(fetcher);
  const ratings = data?.rating ?? [];

  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<unknown>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const groups = useMemo(() => {
    const map = new Map<number, { name: string; ratings: Rating[] }>();
    for (const rating of ratings) {
      const doctorId = rating.doctorData?.id ?? 0;
      const name = rating.doctorData?.doctorName ? t('Dr. {name}', { name: rating.doctorData.doctorName }) : t('Doctor');
      const entry = map.get(doctorId) ?? { name, ratings: [] };
      entry.ratings.push(rating);
      map.set(doctorId, entry);
    }
    return Array.from(map.entries())
      .map(([doctorId, entry]) => ({
        doctorId,
        name: entry.name,
        ratings: entry.ratings,
        average: entry.ratings.reduce((sum, item) => sum + item.rating, 0) / entry.ratings.length,
      }))
      .sort((a, b) => b.ratings.length - a.ratings.length);
  }, [ratings]);

  const remove = async (rating: Rating) => {
    setBusyId(rating.id);
    setActionError(null);
    setNotice(null);
    try {
      await deleteRating(rating.id);
      setNotice(t("Rating #{id} deleted. The doctor's average was recalculated.", { id: rating.id }));
      reload();
    } catch (err) {
      setActionError(err);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={t('Feedback')}
        title={t('Ratings')}
        description={t("Every rating patients have left, grouped by doctor. Deleting one recalculates the doctor's average immediately.")}
      />

      {notice ? (
        <Alert tone="success" className="mb-4">
          {notice}
        </Alert>
      ) : null}
      {actionError ? (
        <div className="mb-4">
          <ErrorNote error={actionError} />
        </div>
      ) : null}

      {loading ? (
        <SkeletonRows rows={3} />
      ) : error ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : ratings.length === 0 ? (
        <EmptyState icon={<Star className="h-5 w-5" />} title={t('No ratings yet')} description={t('Patient reviews appear here once they rate a visit.')} />
      ) : (
        <div className="space-y-8">
          {groups.map((group) => (
            <section key={group.doctorId}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-ink">{group.name}</h2>
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1 text-[12px] text-slate-600 ring-1 ring-slate-200">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {group.average.toFixed(1)} · {group.ratings.length} {group.ratings.length === 1 ? 'rating' : 'ratings'}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {group.ratings.map((rating) => (
                  <Card key={rating.id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-ink">
                          {rating.patientData?.patientName ?? t('Patient')}
                        </p>
                        <p className="truncate text-[12px] text-slate-500">{t('Rating')} <span className="font-mono">#{rating.id}</span>
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[12px] font-semibold text-amber-700 ring-1 ring-amber-200">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {rating.rating}
                      </span>
                    </div>
                    {rating.comment ? <p className="mt-3 text-[13px] leading-relaxed text-slate-600">{rating.comment}</p> : null}
                    <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-rose-600 hover:bg-rose-50"
                        loading={busyId === rating.id}
                        onClick={() => remove(rating)}
                        icon={<Trash2 className="h-3.5 w-3.5" />}
                      >{t('Delete')}</Button>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}