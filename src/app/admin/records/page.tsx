'use client';

import { useCallback, useState } from 'react';
import { FileText, Filter, Trash2 } from 'lucide-react';
import { Alert, EmptyState, ErrorNote, LoadFailure, SkeletonRows } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { Card, Modal, PageHeader } from '@/components/ui/surface';
import { useApi } from '@/lib/useApi';
import { adminMedicalRecords, deleteMedicalRecord } from '@/lib/endpoints';
import { asList, formatDateTime } from '@/lib/format';
import { useT } from '@/i18n';

export default function AdminRecordsPage() {
  const t = useT();
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; label: string } | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<unknown>(null);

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

  const submitDelete = async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await deleteMedicalRecord(deleteTarget.id);
      setNotice(t('Record #{id} deleted. It no longer appears in the patient or doctor views.', { id: deleteTarget.id }));
      setDeleteTarget(null);
      reload();
    } catch (err) {
      setDeleteError(err);
    } finally {
      setDeleteBusy(false);
    }
  };
  const emptyResult = error instanceof Error && /not found/i.test(error.message);

  return (
    <div>
      <PageHeader
        eyebrow={t('Clinical records')}
        title={t('All medical records')}
        description={t('Filter by record, doctor or patient id. Leave everything blank to read the full history.')}
      />

      {notice ? (
        <Alert tone="success" className="mb-4">
          {notice}
        </Alert>
      ) : null}

      <Card className="mb-5 p-4">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setApplied({ ...filters });
            reload();
          }}
        >
          <Field label={t('Record id')} htmlFor="record-id" className="w-32">
            <Input
              id="record-id"
              inputMode="numeric"
              value={filters.MedicalHistory_id}
              onChange={(event) => setFilters((current) => ({ ...current, MedicalHistory_id: event.target.value.replace(/\D/g, '') }))}
              placeholder={t('any')}
            />
          </Field>
          <Field label={t('Doctor id')} htmlFor="doctor-id" className="w-32">
            <Input
              id="doctor-id"
              inputMode="numeric"
              value={filters.doctor_id}
              onChange={(event) => setFilters((current) => ({ ...current, doctor_id: event.target.value.replace(/\D/g, '') }))}
              placeholder={t('any')}
            />
          </Field>
          <Field label={t('Patient id')} htmlFor="patient-id" className="w-32">
            <Input
              id="patient-id"
              inputMode="numeric"
              value={filters.patient_id}
              onChange={(event) => setFilters((current) => ({ ...current, patient_id: event.target.value.replace(/\D/g, '') }))}
              placeholder={t('any')}
            />
          </Field>
          <Button type="submit" icon={<Filter className="h-4 w-4" />}>{t('Apply')}</Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              const cleared = { MedicalHistory_id: '', doctor_id: '', patient_id: '' };
              setFilters(cleared);
              setApplied(cleared);
              reload();
            }}
          >{t('Clear')}</Button>
        </form>
      </Card>

      {loading ? (
        <SkeletonRows rows={3} />
      ) : error && !emptyResult ? (
        <LoadFailure error={error} onRetry={reload} />
      ) : records.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title={t('No records for this filter')}
          description={t('The API answers 404 when nothing matches, which is shown here as an empty list.')}
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('Record')}</th>
                <th>{t('Patient')}</th>
                <th>{t('Doctor')}</th>
                <th>{t('Diagnosis')}</th>
                <th>{t('Visit')}</th>
                <th>{t('Lists')}</th>
                <th className="text-right">{t('Actions')}</th>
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
                      {record.doctorData?.doctorName ? t('Dr. {name}', { name: record.doctorData.doctorName }) : '—'}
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
                    {t('{meds} meds · {tests} tests', { meds: asList(record.medications).length, tests: asList(record.requestedTests).length })}</td>
                  <td>
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-rose-600 hover:bg-rose-50"
                        onClick={() =>
                          setDeleteTarget({
                            id: record.id,
                            label: `#${record.id}${record.patientData?.patientName ? ' · ' + record.patientData.patientName : ''}`,
                          })
                        }
                        icon={<Trash2 className="h-3.5 w-3.5" />}
                      >{t('Delete')}</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {emptyResult ? (
        <Alert tone="info" className="mt-4">{t('Nothing matched that filter. The endpoint returns 404 rather than an empty array.')}</Alert>
      ) : null}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={t('Delete this record?')}
        description={deleteTarget ? deleteTarget.label : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>{t('Close')}</Button>
            <Button variant="danger" onClick={submitDelete} loading={deleteBusy}>{t('Delete record')}</Button>
          </>
        }
      >
        <div className="space-y-3">
          <ErrorNote error={deleteError} />
          <p className="text-[13px] text-slate-600">
            {t('The record disappears from the patient and doctor views. The row stays in the database marked as deleted, so it can be restored with SQL.')}
          </p>
        </div>
      </Modal>
    </div>
  );
}
