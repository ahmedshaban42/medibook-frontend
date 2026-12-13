/**
 * One function per backend route. Paths, methods, auth requirements and payloads
 * follow the Express routers in src/Modules/**\/*.controller.js exactly.
 */
import { ApiError, API_BASE, apiRequest } from './api';
import { getAccessToken } from './session';
import type {
  AdminProfile,
  Appointment,
  AppointmentFile,
  AppointmentKind,
  BloodType,
  DayAppointment,
  Doctor,
  DoctorProfile,
  Gender,
  LoginResult,
  MedicalRecord,
  PatientProfile,
  Rating,
  Role,
} from './types';

/* ------------------------------------------------------------------ auth */

export interface SignUpPayload {
  patientName: string;
  email: string;
  DOB: string;
  gender: Gender;
  password: string;
  phone: string;
  bloodtype: BloodType;
}

/** POST /auth-user/signUp-user -> 201 { message } */
export function signUp(payload: SignUpPayload) {
  return apiRequest<{ message: string }>('/auth-user/signUp-user', { method: 'POST', body: payload });
}

/** POST /auth-user/confirm-email -> 200 { message } */
export function confirmPatientEmail(email: string, otp: string) {
  return apiRequest<{ message: string }>('/auth-user/confirm-email', { method: 'POST', body: { email, otp } });
}

/** POST /auth-user/resend-otp -> 201 { message } */
export function resendPatientOtp(email: string) {
  return apiRequest<{ message: string }>('/auth-user/resend-otp', { method: 'POST', body: { email } });
}

/** POST /auth-user/login-user -> 200 { message, accesstoken, refreshtoken } */
export function loginPatient(email: string, password: string) {
  return apiRequest<LoginResult>('/auth-user/login-user', { method: 'POST', body: { email, password } });
}

/** POST /auth-doctor/login-doctor -> 200 { message, accesstoken, refreshtoken } */
export function loginDoctor(email: string, password: string) {
  return apiRequest<LoginResult>('/auth-doctor/login-doctor', { method: 'POST', body: { email, password } });
}

/** POST /auth-admin/login-admin -> 200 { message, accesstoken, refreshtoken } */
export function loginAdmin(email: string, password: string) {
  return apiRequest<LoginResult>('/auth-admin/login-admin', { method: 'POST', body: { email, password } });
}

/** POST /auth-user/forget-password -> 201 { message } */
export function forgotPassword(email: string) {
  return apiRequest<{ message: string }>('/auth-user/forget-password', { method: 'POST', body: { email } });
}

/** PUT /auth-user/reset-password -> 200 { message } */
export function resetPassword(payload: { email: string; otp: string; newpassword: string; confirmpassword: string }) {
  return apiRequest<{ message: string }>('/auth-user/reset-password', { method: 'PUT', body: payload });
}

/**
 * Sign-out reads the raw `accesstoken` / `refreshtoken` headers, not the
 * Authorization header, so both are sent explicitly.
 */
export function signOut(role: Role, accessToken: string, refreshToken: string) {
  const path =
    role === 'patient' ? '/auth-user/signout-user' : role === 'doctor' ? '/auth-doctor/signout-Doctor' : '/auth-admin/signout-admin';
  return apiRequest<{ message: string }>(path, {
    method: 'POST',
    headers: { accesstoken: accessToken, refreshtoken: refreshToken },
  });
}

/* --------------------------------------------------------------- doctors */

/** GET /doctor/doctors (public) -> 200 { message, doctor: Doctor[] } */
export function listPublicDoctors() {
  return apiRequest<{ message: string; doctor: Doctor[] }>('/doctor/doctors');
}

/** GET /user/get-all-doctors (patient) -> 200 { doctors: Doctor[] } */
export function listDoctorsForPatient() {
  return apiRequest<{ doctors: Doctor[] }>('/user/get-all-doctors', { auth: true });
}

/** GET /doctor/profile (doctor) — the signed-in doctor's own row, without password or OTP fields. */
export function doctorProfile() {
  return apiRequest<{ message: string; doctor: DoctorProfile }>('/doctor/profile', { auth: true });
}

/** PUT /doctor/update-profile-data (doctor) */
export function updateDoctorProfile(payload: {
  doctorName?: string;
  phone?: string;
  DOB?: string;
  specialization?: string;
  experienceYears?: number;
}) {
  return apiRequest<{ message: string }>('/doctor/update-profile-data', { method: 'PUT', auth: true, body: payload });
}

/** PUT /doctor/update-password (doctor) */
export function updateDoctorPassword(payload: { oldpassword: string; newpassword: string; confirmpassword: string }) {
  return apiRequest<{ message: string }>('/doctor/update-password', { method: 'PUT', auth: true, body: payload });
}

/** PATCH /doctor/completed-appointmentStatus/:appointmentId (doctor) */
export function completeAppointment(appointmentId: number | string) {
  return apiRequest<{ message: string }>(`/doctor/completed-appointmentStatus/${appointmentId}`, {
    method: 'PATCH',
    auth: true,
  });
}

/** GET /doctor/get-All-Appointment-In-day?dateTime=yyyy-MM-dd (doctor) */
export function doctorDayAppointments(dateValue: string) {
  return apiRequest<{ message: string; allAppointments: DayAppointment[] }>(
    `/doctor/get-All-Appointment-In-day?dateTime=${encodeURIComponent(dateValue)}`,
    { auth: true },
  );
}

/* --------------------------------------------------------------- patient */

/** GET /user/profile (patient) — no phone: the backend keeps that value as a hash. */
export function patientProfile() {
  return apiRequest<{ message: string; patient: PatientProfile }>('/user/profile', { auth: true });
}

/** PATCH /user/update-patient-profile (patient) */
export function updatePatientProfile(payload: {
  patientName?: string;
  newemail?: string;
  /** Required by the API when newemail is present. */
  currentPassword?: string;
  phone?: string;
  DOB?: string;
  bloodtype?: BloodType;
}) {
  return apiRequest<{ message: string }>('/user/update-patient-profile', { method: 'PATCH', auth: true, body: payload });
}

/** PUT /user/update-patient-password (patient) — blacklists the current access token. */
export function updatePatientPassword(payload: { oldpassword: string; newpassword: string; confirmpassword: string }) {
  return apiRequest<{ message: string }>('/user/update-patient-password', { method: 'PUT', auth: true, body: payload });
}

export interface BookingPayload {
  doctor_id: number;
  /** dd-MM-yyyy hh:mm a */
  dateTime: string;
  timezone: string;
  appointmenttype: AppointmentKind;
}

/** POST /user/Appointment-Booking (patient) */
export function bookAppointment(payload: BookingPayload) {
  return apiRequest<{ message: string; localTime: string; cairoTime: string; zoomLink?: string | null }>(
    '/user/Appointment-Booking',
    { method: 'POST', auth: true, body: payload },
  );
}

/** PATCH /user/Modify-Booking-Date (patient) */
export function rescheduleAppointment(payload: { appointmentid: number | string; newDateTime: string; timezone: string }) {
  return apiRequest<{ message: string; localTime: string; cairoTime: string }>('/user/Modify-Booking-Date', {
    method: 'PATCH',
    auth: true,
    body: payload,
  });
}

/** DELETE /user/Cancellation (patient) — the appointment id travels in the body. */
export function cancelAppointment(appointmentid: number | string) {
  return apiRequest<{ message: string }>('/user/Cancellation', { method: 'DELETE', auth: true, body: { appointmentid } });
}

/** GET /user/get-all-appointments (patient) */
export function myAppointments() {
  return apiRequest<{ message: string; data: Appointment[] }>('/user/get-all-appointments', { auth: true });
}

function uploadPicture(path: string, field: 'profile' | 'cover', file: File) {
  const form = new FormData();
  form.append(field, file);
  return apiRequest<{ message: string; patient?: PatientProfile }>(path, { method: 'POST', auth: true, form });
}

/** POST /user/upload-profile-picture-cloud | /admin/upload-profile-picture-cloud (field: profile, jpeg only) */
export function uploadProfilePicture(scope: 'patient' | 'admin', file: File) {
  const base = scope === 'patient' ? '/user' : '/admin';
  return uploadPicture(`${base}/upload-profile-picture-cloud`, 'profile', file);
}

/** POST /user/upload-cover-picture-cloud | /admin/upload-cover-picture-cloud (field: cover, jpeg only) */
export function uploadCoverPicture(scope: 'patient' | 'admin', file: File) {
  const base = scope === 'patient' ? '/user' : '/admin';
  return uploadPicture(`${base}/upload-cover-picture-cloud`, 'cover', file);
}

export function deleteProfilePicture(scope: 'patient' | 'admin') {
  const base = scope === 'patient' ? '/user' : '/admin';
  return apiRequest<{ message: string }>(`${base}/delete-profile-picture-cloud`, { method: 'DELETE', auth: true });
}

export function deleteCoverPicture(scope: 'patient' | 'admin') {
  const base = scope === 'patient' ? '/user' : '/admin';
  return apiRequest<{ message: string }>(`${base}/delete-cover-picture-cloud`, { method: 'DELETE', auth: true });
}/* ---------------------------------------------------------------- admin */

export interface CreateDoctorPayload {
  doctorName: string;
  email: string;
  password: string;
  phone: string;
  specialization: string;
  experienceYears: number;
  DOB: string;
  gender: Gender;
}

/** GET /admin/profile (admin) */
export function adminProfile() {
  return apiRequest<{ message: string; admin: AdminProfile }>('/admin/profile', { auth: true });
}

/** POST /admin/admin-create-doctor-account (admin) -> 201 */
export function createDoctorAccount(payload: CreateDoctorPayload) {
  return apiRequest<{ message: string }>('/admin/admin-create-doctor-account', { method: 'POST', auth: true, body: payload });
}

/** POST /admin/confirm-doctor-account (admin) */
export function listAdminDoctors() {
  return apiRequest<{ doctors: (Doctor & { isActive: boolean })[] }>('/admin/doctors', { auth: true });
}

export function setDoctorStatus(doctorId: number, isActive: boolean) {
  return apiRequest<{ doctor: { id: number; isActive: boolean } }>(`/admin/doctor-status/${doctorId}`, {
    method: 'PATCH', auth: true, body: { isActive },
  });
}

export function confirmDoctorAccount(email: string, otp: string) {
  return apiRequest<{ message: string }>('/admin/confirm-doctor-account', { method: 'POST', auth: true, body: { email, otp } });
}

/** PUT /admin/Booking-Review/:appointmentId (admin) — `states` is 'confirmed' or 'canceld'. */
export function reviewBooking(appointmentId: number | string, states: 'confirmed' | 'canceld', message?: string) {
  return apiRequest<{ message: string }>(`/admin/Booking-Review/${appointmentId}`, {
    method: 'PUT',
    auth: true,
    body: { states, message: message ?? '' },
  });
}

/** PATCH /admin/reopen-appointment/:appointmentId (admin) — only a completed appointment can be reopened. */
export function reopenAppointment(appointmentId: number | string) {
  return apiRequest<{ message: string; appointment: { id: number; appointmentStatus: string } }>(
    `/admin/reopen-appointment/${appointmentId}`,
    { method: 'PATCH', auth: true },
  );
}

/** GET /admin/findAppointmentDoctor?email= (admin) */
export function findAppointmentsByDoctorEmail(email: string) {
  return apiRequest<{
    message: string;
    doctordata: Array<{
      id: number;
      doctorName: string;
      email: string;
      specialization: string;
      appointmentData: DayAppointment[];
    }>;
  }>(`/admin/findAppointmentDoctor?email=${encodeURIComponent(email)}`, { auth: true });
}

/** GET /admin/findAppointmentpatient?email= (admin) */
export function findAppointmentsByPatientEmail(email: string) {
  return apiRequest<{
    message: string;
    patientData: Array<{
      id: number;
      patientName: string;
      email: string;
      appointmentData: DayAppointment[];
    }>;
  }>(`/admin/findAppointmentpatient?email=${encodeURIComponent(email)}`, { auth: true });
}

/** GET /admin/getAllAppointmentInday?dateTime=yyyy-MM-dd (admin) */
export function adminDayAppointments(dateValue: string) {
  return apiRequest<{ message: string; allAppointments: DayAppointment[] }>(
    `/admin/getAllAppointmentInday?dateTime=${encodeURIComponent(dateValue)}`,
    { auth: true },
  );
}

/**
 * GET /admin/Search-for-a-doctor-or-patient?query=&role= (admin)
 * The backend expects role=doctor or role=Patient (capital P).
 */
export function searchPeople(query: string, role: 'doctor' | 'Patient') {
  return apiRequest<{
    message: string;
    data?: Array<{ id: number; doctorName?: string; patientName?: string; phone?: string; email: string; specialization?: string }>;
  }>(`/admin/Search-for-a-doctor-or-patient?query=${encodeURIComponent(query)}&role=${role}`, { auth: true });
}

/* -------------------------------------------------------- medical history */

export interface MedicalRecordPayload {
  notes: string;
  diagnosis: string;
  medications: string[];
  requestedTests: string[];
}

/** POST /MedicalHistory/create-medical-history/:appointment_id (doctor, confirmed appointments only) */
export function createMedicalRecord(appointmentId: number | string, payload: MedicalRecordPayload) {
  return apiRequest<{ message: string; data: MedicalRecord }>(`/MedicalHistory/create-medical-history/${appointmentId}`, {
    method: 'POST',
    auth: true,
    body: payload,
  });
}

/** GET /MedicalHistory/find-medical-history/:id (doctor) */
export function doctorMedicalRecord(id: number | string) {
  return apiRequest<{ message: string; data: MedicalRecord }>(`/MedicalHistory/find-medical-history/${id}`, { auth: true });
}

/** GET /MedicalHistory/find-all-medical-history (doctor) */
export function doctorMedicalRecords() {
  return apiRequest<{ message: string; data: MedicalRecord[] }>('/MedicalHistory/find-all-medical-history', { auth: true });
}

/** GET /MedicalHistory/patient-medical-history/:id (patient) */
export function patientMedicalRecord(id: number | string) {
  return apiRequest<{ message: string; data: MedicalRecord }>(`/MedicalHistory/patient-medical-history/${id}`, { auth: true });
}

/** GET /MedicalHistory/patient-All-medical-history (patient) */
export function patientMedicalRecords() {
  return apiRequest<{ message: string; data: MedicalRecord[] }>('/MedicalHistory/patient-All-medical-history', { auth: true });
}

/** GET /MedicalHistory/prescription-pdf/:id (patient) — the same PDF that was emailed. */
export async function prescriptionPdf(recordId: number | string): Promise<Blob> {
  const token = getAccessToken();
  const response = await fetch(`${API_BASE}/MedicalHistory/prescription-pdf/${recordId}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: 'no-store',
  });
  if (!response.ok) {
    let message = 'Could not build the prescription PDF';
    try {
      const payload = (await response.json()) as { message?: string };
      if (payload?.message) message = payload.message;
    } catch {
      /* the body was not JSON */
    }
    throw new ApiError(message, response.status);
  }
  const blob = await response.blob();
  // Some proxies strip the content type; without it the browser can refuse to save the file.
  return blob.type === 'application/pdf' ? blob : new Blob([blob], { type: 'application/pdf' });
}

/** GET /MedicalHistory/admin-medical-history (admin) — 404 when the filter matches nothing. */
export function adminMedicalRecords(filters: { MedicalHistory_id?: string; doctor_id?: string; patient_id?: string }) {
  const params = new URLSearchParams();
  if (filters.MedicalHistory_id) params.set('MedicalHistory_id', filters.MedicalHistory_id);
  if (filters.doctor_id) params.set('doctor_id', filters.doctor_id);
  if (filters.patient_id) params.set('patient_id', filters.patient_id);
  const query = params.toString();
  return apiRequest<{ message: string; data: MedicalRecord[] }>(`/MedicalHistory/admin-medical-history${query ? `?${query}` : ''}`, {
    auth: true,
  });
}

/** DELETE /MedicalHistory/delete-medical-history/:id (admin) — soft delete; the row stays in the database. */
export function deleteMedicalRecord(recordId: number | string) {
  return apiRequest<{ message: string; id: number }>(`/MedicalHistory/delete-medical-history/${recordId}`, {
    method: 'DELETE',
    auth: true,
  });
}

/** PUT /MedicalHistory/update-medical-history/:MedicalHistoryid (doctor) */
export function updateMedicalRecord(id: number | string, payload: Partial<MedicalRecordPayload>) {
  return apiRequest<{ message: string; data: MedicalRecord }>(`/MedicalHistory/update-medical-history/${id}`, {
    method: 'PUT',
    auth: true,
    body: payload,
  });
}

/* --------------------------------------------------------------- ratings */

/** POST /Rating/add-rating/:doctor_id (patient) — one rating per doctor. */
export function addRating(doctorId: number | string, rating: number, comment: string) {
  return apiRequest<{ message: string }>(`/Rating/add-rating/${doctorId}`, {
    method: 'POST',
    auth: true,
    body: { rating, comment },
  });
}


/** GET /Rating/my-ratings (patient) — the ratings this patient already made. */
export function myRatings() {
  return apiRequest<{
    message: string;
    ratings: { id: number; doctor_id: number; rating: number; comment: string | null }[];
  }>('/Rating/my-ratings', { auth: true });
}

/** GET /Rating/get-all-rating-doctor/:doctorid (public) — 400 when the doctor has no ratings. */
export function doctorRatings(doctorId: number | string) {
  return apiRequest<{ message: string; rating: Rating[] }>(`/Rating/get-all-rating-doctor/${doctorId}`);
}

/** GET /Rating/get-all-rating (admin) */
export function allRatings() {
  return apiRequest<{ message: string; rating: Rating[] }>('/Rating/get-all-rating', { auth: true });
}

/** DELETE /Rating/delete-rating/:ratingid (admin) */
export function deleteRating(ratingId: number | string) {
  return apiRequest<{ message: string }>(`/Rating/delete-rating/${ratingId}`, { method: 'DELETE', auth: true });
}

/* ----------------------------------------------------------------- files */

/** POST /AppointmentFiles/upload-files-to-appoiment (patient, multipart, max 5 jpeg files) */
export function uploadAppointmentFiles(appointmentId: number | string, fileType: string, files: File[]) {
  const form = new FormData();
  form.append('Appointmentid', String(appointmentId));
  form.append('fileType', fileType);
  files.forEach((file) => form.append('files', file));
  return apiRequest<{ message: string }>('/AppointmentFiles/upload-files-to-appoiment', {
    method: 'POST',
    auth: true,
    form,
  });
}

export type { AppointmentFile };