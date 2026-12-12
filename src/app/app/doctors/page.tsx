'use client';

import { useCallback, useMemo, useState } from 'react';
import { Search, Stethoscope } from 'lucide-react';
import { DoctorCard } from '@/components/doctors/doctor-card';
import { EmptyState, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Input, Select } from '@/components/ui/form';
import { PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { listDoctorsForPatient } from '@/lib/endpoints';
import { useT } from '@/i18n';

export default function PatientDoctorsPage() {
  const t = useT();
  const fetcher = useCallback(() => listDoctorsForPatient(), []);
  const { data, error, loading, reload } = useApi(fetcher);
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState('all');

  const doctors = data?.doctors ?? [];

  const specialties = useMemo(
    () => Array.from(new Set(doctors.map((doctor) => doctor.specialization).filter(Boolean))).sort(),
    [doctors],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return doctors.filter((doctor) => {
      const matchesQuery =
        !needle || doctor.doctorName.toLowerCase().includes(needle) || doctor.specialization.toLowerCase().includes(needle);
      const matchesSpecialty = specialty === 'all' || doctor.specialization === specialty;
      return matchesQuery && matchesSpecialty;
    });
  }, [doctors, query, specialty]);

  return (
    <div>
      <PageHeader
        eyebrow={t('Directory')}
        title={t('Find a doctor')}
        description={t('Choose a specialist and request an appointment. Requests stay pending until the clinic confirms them.')}
      />

      <div className="card mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('Search by name or specialty')}
            className="pl-9"
            aria-label={t('Search doctors')}
          />
        </div>
        <Select value={specialty} onChange={(event) => setSpecialty(event.target.value)} aria-label={t('Filter by specialty')} className="sm:w-64">
          <option value="all">{t('All specialties')}</option>
          {specialties.map((item) => (
            <option key={item} value={item}>
              {t(item)}
            </option>
          ))}
        </Select>
      </div>

      {loading ? (
        <SkeletonRows rows={3} />
      ) : error ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Stethoscope className="h-5 w-5" />}
          title={doctors.length === 0 ? t('No doctors available') : t('No doctor matches that search')}
          description={
            doctors.length === 0
              ? t('An administrator has not added any doctor accounts yet. Try again later.')
              : t('Try a different name, or clear the specialty filter.')
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doctor) => (
            <DoctorCard
              key={doctor.id}
              doctor={doctor}
              actionHref={`/app/book/${doctor.id}`}
              actionLabel={t('Request appointment')}
            />
          ))}
        </div>
      )}
    </div>
  );
}
