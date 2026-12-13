// Types mirror the Sequelize models in the MediBook backend (src/DB/models).

export type Role = 'patient' | 'doctor' | 'admin';

export type AppointmentStatus = 'pending' | 'confirmed' | 'canceld' | 'completed';

export type AppointmentKind = 'in_person' | 'video';

export type Gender = 'male' | 'female';

export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-';

export type FileType =
  | 'x-ray'
  | 'blood test'
  | 'MRI'
  | 'CT scan'
  | 'ultrasound'
  | 'prescription'
  | 'medical report'
  | 'ECG'
  | 'urine test'
  | 'other';

/** Row from GET /doctor/doctors (public) or GET /user/get-all-doctors. */
export interface Doctor {
  id: number;
  doctorName: string;
  email: string;
  phone?: string;
  specialization: string;
  experienceYears: number;
  DOB?: string;
  gender?: Gender;
  averageRating: number | null;
  profileImage: string | null;
  coverImage?: string | null;
}

/** Row from GET /user/get-all-appointments. */
export interface Appointment {
  id: number;
  appointmentStatus: AppointmentStatus;
  dateTime: string;
  appointmenttype: AppointmentKind;
  zoomLink: string | null;
  patient_id: number;
  doctor_id: number;
  admin_id: number | null;
  patientData?: { patientName: string };
  /** One-to-one with tbl_MedicalHistory; empty until the doctor writes the record. */
  MedicalHistoryAppointmentData?: MedicalRecord[] | null;
}

/** Row from the doctor day view and the admin day view (joined shapes differ). */
export interface DayAppointment {
  id: number;
  appointmentStatus: AppointmentStatus;
  dateTime: string;
  appointmenttype: AppointmentKind;
  zoomLink: string | null;
  patient_id: number;
  doctor_id: number;
  patientData?: { patientName: string; phone?: string };
  doctorData?: { doctorName: string; phone?: string; specialization: string };
  appointmentFileData?: AppointmentFile[];
}

export interface MedicalRecord {
  id: number;
  notes: string;
  diagnosis: string;
  medications: string[] | string | null;
  requestedTests: string[] | string | null;
  createdAt?: string;
  patientData?: {
    id: number;
    patientName: string;
    phone?: string;
    gender?: Gender;
    bloodtype?: BloodType;
    DOB?: string;
  };
  doctorData?: {
    id: number;
    doctorName: string;
    email?: string;
    phone?: string;
    specialization?: string;
    DOB?: string;
    gender?: Gender;
  };
  appointmentData?: { id: number; dateTime: string };
}

export interface Rating {
  id: number;
  rating: number;
  comment: string | null;
  patientData?: { id: number; patientName: string };
  doctorData?: { id: number; doctorName: string };
}

export interface AppointmentFile {
  id: number;
  fileurl: string;
  filePublicId: string;
  fileType: FileType;
  fileName: string;
  appointmentId: number;
}

export interface LoginResult {
  message: string;
  accesstoken: string;
  refreshtoken: string;
}

/** Decoded JWT payload: the backend signs `{ id, role, jti, iat, exp }`. */
export interface TokenPayload {
  id: number;
  role: Role;
  jti?: string;
  iat?: number;
  exp?: number;
}

export interface PatientProfile {
  id: number;
  patientName: string;
  email: string;
  phone?: string;
  DOB?: string;
  gender?: Gender;
  bloodtype?: BloodType;
  profileImageUrl?: string | null;
  coverImageUrl?: string | null;
}

export interface DoctorProfile {
  id: number;
  doctorName: string;
  email: string;
  phone?: string;
  specialization?: string;
  experienceYears?: number;
  DOB?: string;
  gender?: Gender;
  profileImage?: string | null;
  coverImage?: string | null;
  averageRating?: number | null;
}

/** Row from GET /admin/profile. */
export interface AdminProfile {
  id: number;
  adminName: string;
  email: string;
  phone?: string;
  DOB?: string;
  gender?: Gender;
  profileImageUrl?: string | null;
  coverImageUrl?: string | null;
}
