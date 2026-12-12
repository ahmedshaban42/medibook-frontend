'use client';

import { useState } from 'react';
import { Search, UserRound } from 'lucide-react';
import { EmptyState, ErrorNote } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Card, PageHeader } from '@/components/ui/surface';
import { searchPeople } from '@/lib/endpoints';
import { useT } from '@/i18n';

interface PersonRow {
  id: number;
  doctorName?: string;
  patientName?: string;
  phone?: string;
  email: string;
  specialization?: string;
}

export default function AdminSearchPage() {
  const t = useT();
  const [role, setRole] = useState<'doctor' | 'Patient'>('doctor');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [rows, setRows] = useState<PersonRow[] | null>(null);
  const [lastQuery, setLastQuery] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await searchPeople(query.trim(), role);
      setRows(result.data ?? []);
      setLastQuery(query.trim());
    } catch (err) {
      setError(err);
      setRows(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow={t('Directory')}
        title={t('Find a doctor or patient')}
        description={t('Searches names, phone numbers and emails with a contains match.')}
      />

      <Card className="p-5">
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
          <Field label={t('Search')} htmlFor="query" className="min-w-[240px] flex-1">
            <Input id="query" required value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('Name, phone or email')} />
          </Field>
          <Field label={t('In')} htmlFor="role" className="w-full sm:w-40">
            <select id="role" className="input" value={role} onChange={(event) => setRole(event.target.value as 'doctor' | 'Patient')}>
              <option value="doctor">{t('Doctors')}</option>
              <option value="Patient">{t('Patients')}</option>
            </select>
          </Field>
          <Button type="submit" loading={busy} icon={<Search className="h-4 w-4" />}>{t('Search')}</Button>
        </form>

        <div className="mt-5">
          <ErrorNote error={error} />
          {rows === null ? (
            <p className="text-[13px] text-slate-500">{t('Results appear here.')}</p>
          ) : rows.length === 0 ? (
            <EmptyState
              icon={<UserRound className="h-5 w-5" />}
              title={t('Nobody matched')}
              description={t('No {kind} matched "{query}".', { kind: role === 'doctor' ? t('doctor') : t('patient'), query: lastQuery })}
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {rows.map((row) => (
                <li key={`${role}-${row.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="text-[13px] font-semibold text-ink">
                      {role === 'doctor' ? t('Dr. {name}', { name: row.doctorName ?? '—' }) : (row.patientName ?? '—')}
                    </p>
                    <p className="text-[12px] text-slate-500">
                      {row.email}
                      {row.phone ? ` · ${row.phone}` : ''}
                      {row.specialization ? ` · ${t(row.specialization)}` : ''}
                    </p>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-[11px] text-slate-600">#{row.id}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      <p className="mt-4 text-[12px] leading-relaxed text-slate-500">{t('Note: the API expects')} <span className="font-mono">role=doctor</span> {t('or')} <span className="font-mono">role=Patient</span> {t('with a capital P. This page sends the exact values the backend matches on.')}</p>
    </div>
  );
}
