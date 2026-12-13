# MediBook Frontend

A complete Next.js frontend for the MediBook API (patient / doctor / admin). Every screen is wired to a real endpoint from the backend routers, with loading, empty and error states for each one.

Stack: Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS + lucide-react icons. No paid services, no component kit.

The interface supports English (default) and Arabic. Use the EN / ع switcher to change languages. Arabic uses right-to-left layout and the Cairo font. The one-year `medibook.lang` cookie remembers the choice. The root layout reads it on each request, so app pages are rendered on demand; static assets stay static.

## 1. Requirements

- Node.js 18.18 or newer (Node 20 LTS recommended)
- npm 9+
- The MediBook backend running (Express + MySQL), reachable over HTTP

## 2. Install and run

```bash
npm install
cp .env.example .env.local     # then edit it (see below)
npm run dev                    # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Use `npm run typecheck` for TypeScript checks. The `npm run lint` script requires ESLint setup first.

## 3. Environment values you need to fill in

| Variable              | What it is                                                    | Example                 |
| --------------------- | ------------------------------------------------------------- | ----------------------- |
| `NEXT_PUBLIC_API_URL` | Base URL of the backend. No trailing slash, no `/api` suffix. | `http://localhost:4000` |

Notes:

- `NEXT_PUBLIC_*` values are baked in at build time. If you change the URL, restart `npm run dev`, or rebuild for production.
- The backend port is `process.env.PORT`. If your Express server also runs on 3000, give one of them a different port (for example `PORT=4000` on the backend, then `NEXT_PUBLIC_API_URL=http://localhost:4000`).

### Backend change required for the browser to talk to the API

For local development, set `FRONTEND_ORIGIN=http://localhost:3000` in the backend's `src/config/.dev.env` and restart Express. On Railway, set `FRONTEND_ORIGIN` to the deployed frontend origin. To allow multiple origins, separate them with commas. Each must match exactly (scheme, hostname and port if applicable), with no path or trailing slash.

## 4. Pages

Public

| Route              | What it does                                                                           |
| ------------------ | -------------------------------------------------------------------------------------- |
| `/`                | Landing page: what the product does, booking rules, quick links                        |
| `/doctors`         | Public doctor directory with search and specialty filter                               |
| `/doctors/[id]`    | Doctor profile: specialization, experience, ratings, booking entry point               |
| `/login`           | One form, three roles (patient / doctor / admin); each posts to its own login endpoint |
| `/register`        | Patient sign-up, then email OTP verification                                           |
| `/verify-email`    | OTP confirmation, resend with cooldown                                                 |
| `/forgot-password` | Request a reset OTP by email                                                           |
| `/reset-password`  | OTP + new password                                                                     |

Patient (`/app`, role: patient)

| Route                          | What it does                                                                                                         |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `/app`                         | Dashboard: counts, next appointment, recent records, doctors available                                               |
| `/app/doctors`                 | Doctor directory for patients (search, specialty, rating, book)                                                      |
| `/app/book/[doctorId]`         | Booking form: date, time, visit type (in person / video), timezone                                                   |
| `/app/appointments`            | All appointments, newest first; reschedule, cancel, attach files, Join Zoom, view record                             |
| `/app/appointments/[id]/files` | Upload appointment files (up to 5 JPEGs + file type)                                                                 |
| `/app/records`                 | Medical records list                                                                                                 |
| `/app/records/[id]`            | One record: diagnosis, notes, medications, requested tests                                                           |
| `/app/ratings`                 | Rate a doctor (1 to 5 + comment)                                                                                     |
| `/app/profile`                 | Prefilled from `GET /user/profile`: name, date of birth, blood type, pictures. Update them, change email or password |

Doctor (`/doctor`, role: doctor)

| Route                                 | What it does                                                                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `/doctor`                             | Today's schedule, pending work, quick actions                                                                                |
| `/doctor/appointments`                | Day view by date; mark a visit completed                                                                                     |
| `/doctor/records`                     | All medical records written by this doctor                                                                                   |
| `/doctor/records/new/[appointmentId]` | Write a record for a confirmed appointment                                                                                   |
| `/doctor/records/[id]`                | View and edit a record                                                                                                       |
| `/doctor/profile`                     | Prefilled from `GET /doctor/profile`: name, specialization, experience, phone, date of birth. Update them or change password |

Admin (`/admin`, role: admin)

| Route                 | What it does                                                                        |
| --------------------- | ----------------------------------------------------------------------------------- |
| `/admin`              | Overview: today's bookings by status, quick links                                   |
| `/admin/appointments` | Day review: confirm or cancel each request, plus one-person history lookup by email |
| `/admin/doctors`      | Create a doctor account, then confirm it with the OTP                               |
| `/admin/search`       | Search doctors or patients by name, email or phone                                  |
| `/admin/records`      | Filter medical records by record id, doctor id or patient id                        |
| `/admin/ratings`      | Every rating, delete one                                                            |
| `/admin/profile`      | Profile and cover pictures, loaded from `GET /admin/profile`                        |

## 5. How auth is handled

- Login hits the role's own endpoint (`/auth-user/login-user`, `/auth-doctor/login-doctor`, `/auth-admin/login-admin`) and stores `accesstoken`, `refreshtoken`, the role, the user id, the email and the display name in `localStorage` under `medibook.session.v1`.
- Every protected request sends `Authorization: Bearer <accesstoken>`.
- Sign-out is the one exception: `/auth-user/signout-user`, `/auth-doctor/signout-Doctor` and `/auth-admin/signout-admin` read the raw `accesstoken` and `refreshtoken` **headers**, not `Authorization`. The client sends both headers explicitly and clears the local session before the request.
- Each workspace has a role guard. Opening `/admin/...` as a patient redirects to `/login`. Protected API requests with missing, expired or blacklisted access tokens return 401.
- There is no token-refresh endpoint in the backend, so the app does not try to refresh. When the access token expires, the user is sent back to `/login`.

## 6. Endpoints used (nothing invented)

Auth

| Method | Path                          | Auth                                  | Body / query                                                  |
| ------ | ----------------------------- | ------------------------------------- | ------------------------------------------------------------- |
| POST   | `/auth-user/signUp-user`      | none                                  | `patientName, email, DOB, gender, password, phone, bloodtype` |
| POST   | `/auth-user/confirm-email`    | none                                  | `email, otp`                                                  |
| POST   | `/auth-user/resend-otp`       | none                                  | `email`                                                       |
| POST   | `/auth-user/login-user`       | none                                  | `email, password`                                             |
| POST   | `/auth-user/forget-password`  | none                                  | `email`                                                       |
| PUT    | `/auth-user/reset-password`   | none                                  | `email, otp, newpassword, confirmpassword`                    |
| POST   | `/auth-user/signout-user`     | headers `accesstoken`, `refreshtoken` | -                                                             |
| POST   | `/auth-doctor/login-doctor`   | none                                  | `email, password`                                             |
| POST   | `/auth-doctor/signout-Doctor` | headers `accesstoken`, `refreshtoken` | -                                                             |
| POST   | `/auth-admin/login-admin`     | none                                  | `email, password`                                             |
| POST   | `/auth-admin/signout-admin`   | headers `accesstoken`, `refreshtoken` | -                                                             |

Doctors and patients

| Method      | Path                                                                                                                                                   | Auth    | Body / query                                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------- |
| GET         | `/doctor/doctors`                                                                                                                                      | none    | -                                                                                                                   |
| GET         | `/user/get-all-doctors`                                                                                                                                | patient | -                                                                                                                   |
| GET         | `/doctor/profile`                                                                                                                                      | doctor  | - (password and OTP fields excluded)                                                                                |
| PUT         | `/doctor/update-profile-data`                                                                                                                          | doctor  | `doctorName, phone, DOB, specialization, experienceYears`                                                           |
| PUT         | `/doctor/update-password`                                                                                                                              | doctor  | `oldpassword, newpassword, confirmpassword`                                                                         |
| GET         | `/doctor/get-All-Appointment-In-day`                                                                                                                   | doctor  | `?dateTime=yyyy-MM-dd`                                                                                              |
| PATCH       | `/doctor/completed-appointmentStatus/:appointmentId`                                                                                                   | doctor  | -                                                                                                                   |
| GET         | `/user/profile`                                                                                                                                        | patient | -                                                                                                                   |
| PATCH       | `/user/update-patient-profile`                                                                                                                         | patient | `patientName, newemail, currentPassword, phone, DOB, bloodtype` (`currentPassword` is required when changing email) |
| PUT         | `/user/update-patient-password`                                                                                                                        | patient | `oldpassword, newpassword, confirmpassword`                                                                         |
| POST        | `/user/Appointment-Booking`                                                                                                                            | patient | `doctor_id, dateTime ("dd-MM-yyyy hh:mm a"), timezone, appointmenttype`                                             |
| PATCH       | `/user/Modify-Booking-Date`                                                                                                                            | patient | `appointmentid, newDateTime, timezone`                                                                              |
| DELETE      | `/user/Cancellation`                                                                                                                                   | patient | `appointmentid` (in the body)                                                                                       |
| GET         | `/user/get-all-appointments`                                                                                                                           | patient | -                                                                                                                   |
| POST        | `/user/upload-profile-picture-cloud`, `/user/upload-cover-picture-cloud`                                                                               | patient | multipart `profile` / `cover`, JPEG only                                                                            |
| DELETE      | `/user/delete-profile-picture-cloud`, `/user/delete-cover-picture-cloud`                                                                               | patient | -                                                                                                                   |
| POST/DELETE | `/admin/upload-profile-picture-cloud`, `/admin/upload-cover-picture-cloud`, `/admin/delete-profile-picture-cloud`, `/admin/delete-cover-picture-cloud` | admin   | same as the patient pair                                                                                            |

Admin

| Method | Path                                    | Auth  | Body / query                                                                       |
| ------ | --------------------------------------- | ----- | ---------------------------------------------------------------------------------- |
| GET    | `/admin/profile`                        | admin | - (password excluded)                                                              |
| POST   | `/admin/admin-create-doctor-account`    | admin | `doctorName, email, password, phone, specialization, experienceYears, DOB, gender` |
| POST   | `/admin/confirm-doctor-account`         | admin | `email, otp`                                                                       |
| GET    | `/admin/getAllAppointmentInday`         | admin | `?dateTime=yyyy-MM-dd`                                                             |
| PUT    | `/admin/Booking-Review/:appointmentId`  | admin | `states: "confirmed"` or `"canceld"`, `message`                                    |
| GET    | `/admin/findAppointmentDoctor`          | admin | `?email=`                                                                          |
| GET    | `/admin/findAppointmentpatient`         | admin | `?email=`                                                                          |
| GET    | `/admin/Search-for-a-doctor-or-patient` | admin | `?query=&role=doctor` or `role=Patient`                                            |

Medical records, ratings, files

| Method | Path                                                       | Auth    | Body / query                                               |
| ------ | ---------------------------------------------------------- | ------- | ---------------------------------------------------------- |
| POST   | `/MedicalHistory/create-medical-history/:appointment_id`   | doctor  | `notes, diagnosis, medications[], requestedTests[]`        |
| PUT    | `/MedicalHistory/update-medical-history/:MedicalHistoryid` | doctor  | partial of the above                                       |
| GET    | `/MedicalHistory/find-medical-history/:id`                 | doctor  | -                                                          |
| GET    | `/MedicalHistory/find-all-medical-history`                 | doctor  | -                                                          |
| GET    | `/MedicalHistory/patient-medical-history/:id`              | patient | -                                                          |
| GET    | `/MedicalHistory/patient-All-medical-history`              | patient | -                                                          |
| GET    | `/MedicalHistory/admin-medical-history`                    | admin   | `?MedicalHistory_id=&doctor_id=&patient_id=`               |
| POST   | `/Rating/add-rating/:doctor_id`                            | patient | `rating, comment`                                          |
| GET    | `/Rating/get-all-rating-doctor/:doctorid`                  | none    | -                                                          |
| GET    | `/Rating/get-all-rating`                                   | admin   | -                                                          |
| DELETE | `/Rating/delete-rating/:ratingid`                          | admin   | -                                                          |
| POST   | `/AppointmentFiles/upload-files-to-appoiment`              | patient | multipart `Appointmentid, fileType, files[]` (max 5, JPEG) |

## 7. Backend behaviour the UI works around

Current backend behavior and limits:

1. Book future dates up to 90 days ahead. Start times are every 30 minutes, from 8:00 AM through 7:30 PM Cairo time.
2. A patient can book the same doctor once per Cairo calendar day.
3. Patient, doctor and admin profiles load from `GET /user/profile`, `GET /doctor/profile` and `GET /admin/profile`, respectively.
4. **Uploaded appointment files cannot be listed.** `/AppointmentFiles` only has upload, so `/app/appointments/[id]/files` confirms the upload and says the files are with the clinic instead of listing them.
5. `GET /doctor/doctors` returns public profile fields only.
6. The doctor day view includes patient names.
7. The ratings endpoint returns 200 with an empty `rating` array when a doctor has no reviews.
8. **Admin search takes `role=doctor` or `role=Patient`** (capital P). The form sends exactly those values.
9. **Status vocabulary is `pending`, `confirmed`, `canceld`, `completed`.** `canceld` is spelled that way in the API; the UI shows "Cancelled".
10. Doctors can update their profile details, but cannot change their email from the doctor profile form.
11. Missing, expired or blacklisted access tokens return 401.
12. **JPEG only.** Multer accepts `image/jpeg` for pictures and appointment files, so the file pickers filter to JPEG and say so.

## 8. Project layout

```
src/
  app/                     routes (App Router)
    page.tsx               landing
    doctors/               public directory and doctor profile
    login, register, verify-email, forgot-password, reset-password
    app/                   patient workspace
    doctor/                doctor workspace
    admin/                 admin workspace
  components/
    ui/                    button, form controls, feedback, surfaces
    layout/                header, footer, app shell, role guard, session watcher
    doctors/, appointments/  shared pieces
  lib/
    api.ts                 fetch wrapper: base URL, auth header, error normalisation
    endpoints.ts           one typed function per backend route
    auth.tsx               session context, login, sign-out
    session.ts             localStorage persistence
    types.ts               API shapes
    format.ts              date, time, name and number formatting
    constants.ts           specialties, blood types, genders, visit types
```

## 9. Trying it as each role

1. Patient: `/register`, confirm the OTP from the email, sign in. Book a doctor, then open My appointments.
2. Doctor: the admin creates the account at `/admin/doctors`, confirms the OTP, then the doctor signs in at `/login` with role Doctor.
3. Admin: sign in at `/login` with role Admin, open Booking review, confirm or cancel a pending request.

New patient phone updates are stored as entered. Older hashed values cannot be recovered.

## Theme switcher (light, dark, system)

- Three-state control in `src/components/layout/theme-switcher.tsx`: Light, Dark, System. Default on a first visit is System.
- State lives in `src/lib/theme.tsx` (`ThemeProvider`, `useTheme`). The choice is stored in `localStorage` under `medibook.theme`. While on System the app follows the OS setting live, and other open tabs stay in sync.
- No white flash: a tiny inline script in `<head>` (`THEME_INIT_SCRIPT`) sets the `dark` class on `<html>` before first paint.
- Tailwind uses `darkMode: 'class'`. Colours are CSS variables declared in `src/app/globals.css` (`:root` for light, `.dark` for dark) and mapped in `tailwind.config.ts` (`slate`, `ink`, `page`, `surface`, `tint`, `panel`, `brand-50/100/200`). Light values are the old ones, so light mode looks the same.
- Added tokens: `bg-surface` replaces `bg-white`, `bg-page` replaces `bg-[#f6f8f9]`, `bg-panel` replaces `bg-ink` (always-dark panels). Use these for new components and dark mode works without `dark:` classes.
- The switcher sits in the public header (and mobile menu), the app sidebar and mobile top bar (patient, doctor, admin), and the sign-in/register screens.
