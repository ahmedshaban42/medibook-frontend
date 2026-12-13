import type { MedicalRecord } from './types';
import { intlLocale } from '@/i18n/locale';
import { translate } from '@/i18n/translate';

export const CAIRO = 'Africa/Cairo';

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}

/** Local IANA zone of the browser, which the booking endpoint requires. */
export function localTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || CAIRO;
  } catch {
    return CAIRO;
  }
}

function upperMeridiem(value: string): string {
  return value.replace(/\b(am|pm)\b/gi, (match) => match.toUpperCase());
}

export function formatDateTime(iso: string | null | undefined, zone = CAIRO): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return upperMeridiem(
    new Intl.DateTimeFormat(intlLocale(), {
      timeZone: zone,
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date),
  );
}

/** Same as formatDateTime but drops the year when it is the current one, so it fits a narrow card. */
export function formatCompactDateTime(iso: string | null | undefined, zone = CAIRO): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const sameYear = new Date().getFullYear() === Number(new Intl.DateTimeFormat(intlLocale(), { timeZone: zone, year: 'numeric' }).format(date));
  return upperMeridiem(
    new Intl.DateTimeFormat(intlLocale(), {
      timeZone: zone,
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      ...(sameYear ? {} : { year: 'numeric' as const }),
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date),
  );
}

export function formatDate(iso: string | null | undefined, zone = CAIRO): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(intlLocale(), {
    timeZone: zone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatTime(iso: string | null | undefined, zone = CAIRO): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return upperMeridiem(
    new Intl.DateTimeFormat(intlLocale(), {
      timeZone: zone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date),
  );
}

export function isSameDay(iso: string, day: Date, zone = CAIRO): boolean {
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' });
  return fmt.format(new Date(iso)) === fmt.format(day);
}

export function toDateInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Today's date in Cairo as a yyyy-MM-dd input value, whatever zone the visitor is in. */
export function cairoDateInputValue(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: CAIRO, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

/** Moves a yyyy-MM-dd input value by whole days without going through a timezone. */
export function shiftDateInputValue(value: string, days: number): string {
  const [year, month, day] = value.split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day));
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}-${String(shifted.getUTCDate()).padStart(2, '0')}`;
}

function zoneOffsetMinutes(at: Date, zone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
  return (asUtc - at.getTime()) / 60000;
}

/** The exact instant of a wall-clock date and time in the given IANA zone. */
export function zonedDateTimeToDate(dateValue: string, timeValue: string, zone: string): Date {
  const [year, month, day] = dateValue.split('-').map(Number);
  const [hour, minute] = timeValue.split(':').map(Number);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  return new Date(asUtc - zoneOffsetMinutes(new Date(asUtc), zone) * 60000);
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/**
 * Builds the exact string the API parses: `dd-MM-yyyy hh:mm a`.
 * `date` is a yyyy-MM-dd input value, `time` an HH:mm input value.
 */
export function toApiDateTime(dateValue: string, timeValue: string): string {
  const [year, month, day] = dateValue.split('-');
  const [hour24, minute] = timeValue.split(':').map(Number);
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${day}-${month}-${year} ${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${suffix}`;
}

/** Normalizes a JSON column that may arrive as an array, a JSON string or null. */
export function asList(value: string[] | string | null | undefined): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string' && item.trim().length > 0);
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map(String).filter((item) => item.trim().length > 0);
    return [String(parsed)];
  } catch {
    return value
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
}

export function linesToList(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
}

/** Turns an email local part into something presentable: "ahmed.shapan" -> "Ahmed Shapan". */
export function humanizeName(value: string | null | undefined): string {
  if (!value) return 'there';
  return value
    .split('@')[0]
    .replace(/[._\-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function initials(name: string | null | undefined): string {
  if (!name) return '?';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function recordMedications(record: MedicalRecord): string[] {
  return asList(record.medications);
}

export function ageFrom(dob: string | null | undefined): string {
  if (!dob) return '—';
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return '—';
  const diff = Date.now() - birth.getTime();
  const years = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  return years > 0 ? translate('{n} yrs', { n: years }) : '—';
}

export function ratingValue(value: number | null | undefined): string {
  if (value === null || value === undefined) return translate('New');
  return Number(value).toFixed(1);
}
