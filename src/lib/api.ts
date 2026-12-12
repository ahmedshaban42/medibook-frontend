import { getAccessToken } from './session';
import { translate } from '@/i18n/translate';

export const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  details: string[];

  constructor(message: string, status = 0, details: string[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }

  get isNetwork() {
    return this.status === 0;
  }
}

/** The backend answers 400 (not 401) for a missing or blacklisted token. */
const SESSION_PATTERNS = [
  'please enter access token',
  'please login first',
  'jwt expired',
  'jwt malformed',
  'invalid token',
  'invalid signature',
];

export function isSessionError(error: unknown): boolean {
  if (!(error instanceof ApiError)) return false;
  if (error.status === 401) return true;
  const text = `${error.message} ${error.details.join(' ')}`.toLowerCase();
  return SESSION_PATTERNS.some((p) => text.includes(p));
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** multipart/form-data; the browser sets the boundary. */
  form?: FormData;
  auth?: boolean;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, form, auth = false, headers = {}, signal } = options;

  const finalHeaders: Record<string, string> = { Accept: 'application/json', ...headers };
  if (!form && body !== undefined) finalHeaders['Content-Type'] = 'application/json';
  if (auth) {
    const token = getAccessToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: finalHeaders,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
      signal,
      cache: 'no-store',
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    throw new ApiError(
      translate('Cannot reach the MediBook API at {api}. Check that the backend is running and that NEXT_PUBLIC_API_URL points to it.', {
        api: API_BASE,
      }),
      0,
    );
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const record = (payload ?? {}) as Record<string, unknown>;
    const message =
      typeof record.message === 'string' && record.message
        ? record.message
        : translate('Request failed with status {status}', { status: response.status });
    let details: string[] = [];
    if (typeof record.error === 'string') details = [record.error];
    else if (Array.isArray(record.error)) details = record.error.map(String);
    throw new ApiError(message, response.status, details);
  }

  return payload as T;
}

/** Human-readable text for any thrown value, including Joi arrays. */
export function errorText(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.details.length) return error.details.map((detail) => translate(detail)).join(' · ');
    return translate(error.message);
  }
  if (error instanceof Error) return translate(error.message);
  return translate('Something went wrong. Please try again.');
}
