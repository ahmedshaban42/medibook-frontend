'use client';

import { useCallback, useState } from 'react';
import { FileText, Filter } from 'lucide-react';
import { Alert, EmptyState, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Card, PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { adminMedicalRecords } from '@/lib/endpoints';
import { asList, formatDateTime } from '@/lib/format';

export default function AdminRecordsPage() {
  const [filters, setFilters] = useState({ MedicalHistory_id: '', doctor_id: '', patient_id: '' });
  const [applied, setApplied] = useState({ MedicalHistory_id: '', doctor_id: '', patient_id: '' });

  const fetcher = useCallback(
    () =>
      adminMedicalRecords({
        MedicalHistory_id: applied.MedicalHistory_id || undefined,
        doctor_id: applied.doctor_id || undefined,
        patient_id: applied.patient_id || undefined,
      }),
    [applied],
  );

  const { data, error, loading, reload } = useApi(fetcher, [applied]);
  const records = data?.data ?? [];
  const emptyResult = error instanceof Error && /not found/i.test(error.message);

  return (
    <div>
      <PageHeader
        eyebrow="Clinical records"
        title="All medical records"
        description="Filter by record, doctor or patient id. Leave everything blank to read the full history."
      />

      <Card className="mb-5 p-4">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setApplied({ ...filters });
            reload();
          }}
        >
          <Field label="Record id" htmlFor="record-id" className="w-32">
            <Input
              id="record-id"
              inputMode="numeric"
              value={filters.MedicalHistory_id}
              onChange={(event) => setFilters((current) => ({ ...current, MedicalHistory_id: event.target.value.replace(/\D/g, '') }))}
              placeholder="any"
            />
          </Field>
          <Field label="Doctor id" htmlFor="doctor-id" className="w-32">
            <Input
              id="doctor-id"
              inputMode="numeric"
              value={filters.doctor_id}
              onChange={(event) => setFilters((current) => ({ ...current, doctor_id: event.target.value.replace(/\D/g, '') }))}
              placeholder="any"
            />
          </Field>
          <Field label="Patient id" htmlFor="patient-id" className="w-32">
            <Input
              id="patient-id"
              inputMode="numeric"
              value={filters.patient_id}
              onChange={(event) => setFilters((current) => ({ ...current, patient_id: event.target.value.replace(/\D/g, '') }))}
              placeholder="any"
            />
          </Field>
          <Button type="submit" icon={<Filter className="h-4 w-4" />}>
            Apply
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              const cleared = { MedicalHistory_id: '', doctor_id: '', patient_id: '' };
              setFilters(cleared);
              setApplied(cleared);
              reload();
            }}
          >
            Clear
          </Button>
        </form>
      </Card>

      {loading ? (
        <SkeletonRows rows={3} />
      ) : error && !emptyResult ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : records.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title="No records for this filter"
          description="The API answers 404 when nothing matches, which is shown here as an empty list."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Record</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Diagnosis</th>
                <th>Visit</th>
                <th>Lists</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td className="font-mono text-[12px] text-slate-600">#{record.id}</td>
                  <td>
                    <p className="font-medium text-ink">{record.patientData?.patientName ?? '—'}</p>
                    <p className="text-[12px] text-slate-500">{record.patientData?.bloodtype ?? ''}</p>
                  </td>
                  <td>
                    <p className="font-medium text-ink">
                      {record.doctorData?.doctorName ? `Dr. ${record.doctorData.doctorName}` : '—'}
                    </p>
                    <p className="text-[12px] text-slate-500">{record.doctorData?.specialization ?? ''}</p>
                  </td>
                  <td className="max-w-[220px]">
                    <p className="truncate text-ink">{record.diagnosis || '—'}</p>
                    <p className="truncate text-[12px] text-slate-500">{record.notes}</p>
                  </td>
                  <td className="whitespace-nowrap text-[12px] text-slate-600">
                    {record.appointmentData?.dateTime ? formatDateTime(record.appointmentData.dateTime) : '—'}
                  </td>
                  <td className="whitespace-nowrap text-[12px] text-slate-600">
                    {asList(record.medications).length} meds · {asList(record.requestedTests).length} tests
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {emptyResult ? (
        <Alert tone="info" className="mt-4">
          Nothing matched that filter. The endpoint returns 404 rather than an empty array.
        </Alert>
      ) : null}
    </div>
  );
}
