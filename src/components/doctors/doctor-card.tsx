'use client';

import Link from 'next/link';
import { ArrowUpRight, BriefcaseMedical, CalendarPlus } from 'lucide-react';
import { Avatar, Stars } from '@/components/ui/surface';
import type { Doctor } from '@/lib/types';
import { useT } from '@/i18n';

export function DoctorCard({
  doctor,
  detailHref,
  actionHref,
  actionLabel = 'Book',
}: {
  doctor: Doctor;
  detailHref?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  const t = useT();
  return (
    <article className="card card-hover flex flex-col p-5">
      <div className="flex items-start gap-3">
        <Avatar src={doctor.profileImage} name={doctor.doctorName} size={48} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-semibold text-ink">{t('Dr. {name}', { name: doctor.doctorName })}</h3>
          <p className="mt-0.5 truncate text-[13px] text-slate-500">{t(doctor.specialization)}</p>
        </div>
        {detailHref ? (
          <Link
            href={detailHref}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label={t('Open {name}', { name: doctor.doctorName })}
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <BriefcaseMedical className="h-3.5 w-3.5 text-slate-400" />
          {t('{n} yrs experience', { n: doctor.experienceYears })}</span>
        <Stars value={doctor.averageRating} />
      </div>

      {actionHref ? (
        <Link href={actionHref} className="btn-primary btn-sm mt-5 w-full">
          <CalendarPlus className="h-3.5 w-3.5" />
          {actionLabel}
        </Link>
      ) : detailHref ? (
        <Link href={detailHref} className="btn-secondary btn-sm mt-5 w-full">{t('View profile')}</Link>
      ) : null}
    </article>
  );
}
