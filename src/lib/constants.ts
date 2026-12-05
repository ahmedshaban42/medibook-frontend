import type { AppointmentStatus, BloodType, FileType } from './types';

export const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export const FILE_TYPES: FileType[] = [
  'x-ray',
  'blood test',
  'MRI',
  'CT scan',
  'ultrasound',
  'prescription',
  'medical report',
  'ECG',
  'urine test',
  'other',
];

export const SPECIALIZATIONS = [
  'Cardiology',
  'Dermatology',
  'Dentistry',
  'ENT',
  'Gastroenterology',
  'General Practice',
  'Internal Medicine',
  'Neurology',
  'Obstetrics & Gynecology',
  'Oncology',
  'Ophthalmology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'Pulmonology',
  'Rheumatology',
  'Urology',
];

export const STATUS_META: Record<
  AppointmentStatus,
  { label: string; className: string; dot: string }
> = {
  pending: {
    label: 'Pending review',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
    dot: 'bg-amber-500',
  },
  confirmed: {
    label: 'Confirmed',
    className: 'bg-brand-50 text-brand-700 ring-brand-200',
    dot: 'bg-brand-500',
  },
  canceld: {
    label: 'Cancelled',
    className: 'bg-rose-50 text-rose-700 ring-rose-200',
    dot: 'bg-rose-500',
  },
  completed: {
    label: 'Completed',
    className: 'bg-slate-100 text-slate-700 ring-slate-200',
    dot: 'bg-slate-500',
  },
};

/** The API only accepts `dd-MM-yyyy hh:mm a` and books between 08:00 and 20:00. */
export const BOOKING_OPEN_HOUR = 8;
export const BOOKING_CLOSE_HOUR = 20;

export const MAX_FILES_PER_UPLOAD = 5;

/** Uploads are limited to image/jpeg by the backend's multer file filter. */
export const ACCEPTED_IMAGE_TYPES = 'image/jpeg,.jpg,.jpeg';
