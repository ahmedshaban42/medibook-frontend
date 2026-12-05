# MediBook Frontend

A complete Next.js frontend for the MediBook API (patient / doctor / admin). Every screen is wired to a real endpoint from the backend routers, with loading, empty and error states for each one.

Stack: Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS + lucide-react icons. No paid services, no component kit.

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

Other scripts: `npm run typecheck` (tsc, no emit), `npm run lint`.

## 3. Environment values you need to fill in

| Variable | What it is | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the backend. No trailing slash, no `/api` suffix. | `http://localhost:3000` |

Notes:

- `NEXT_PUBLIC_*` values are baked in at build time. If you change the URL, restart `npm run dev`, or rebuild for production.
- The backend port is `process.env.PORT`. If your Express server also runs on 3000, give one of them a different port (for example `PORT=4000` on the backend, then `NEXT_PUBLIC_API_URL=http://localhost:4000`).

### Backend change required for the browser to talk to the API

`src/main.js` builds its CORS whitelist from `FRONTEND_ORIGIN`:

```js
const whitList = [process.env.FRONTEND_ORIGIN]
```

Add this line to your backend env file (`src/config/.development.env`) and restart Express:

```
FRONTEND_ORIGIN=http://localhost:3000
```

If you deploy the frontend, use the deployed origin instead. The whitelist holds a single value, so keep the one you are actually using.

## 4. Pages

Public

| Route | What it does |
| --- | --- |
| `/` | Landing page: what the product does, live doctor count, quick links |
| `/doctors` | Public doctor directory with search and specialty filter |
| `/doctors/[id]` | Doctor profile: specialization, experience, ratings, booking entry point |
| `/login` | One form, three roles (patient / doctor / admin); each posts to its own login endpoint |
| `/register` | Patient sign-up, then email OTP verification |
| `/verify-email` | OTP confirmation, resend with cooldown |
| `/forgot-password` | Request a reset OTP by email |
| `/reset-password` | OTP + new password |

Patient (`/app`, role: patient)

| Route | What it does |
| --- | --- |
| `/app` | Dashboard: counts, next appointment, recent records, doctors available |
| `/app/doctors` | Doctor directory for patients (search, specialty, rating, book) |
| `/app/book/[doctorId]` | Booking form: date, time, visit type (in person / video), timezone |
| `/app/appointments` | All appointments, newest first; reschedule, cancel, attach files, Join Zoom, view record |
| `/app/appointments/[id]/files` | Upload appointment files (up to 5 JPEGs + file type) |
| `/app/records` | Medical records list |
| `/app/records/[id]` | One record: diagnosis, notes, medications, requested tests |
| `/app/ratings` | Rate a doctor (1 to 5 + comment) |
| `/app/profile` | Prefilled from `GET /user/profile`: name, date of birth, blood type, pictures. Update them, change email or password |

Doctor (`/doctor`, role: doctor)

| Route | What it does |
| --- | --- |
| `/doctor` | Today's schedule, pending work, quick actions |
| `/doctor/appointments` | Day view by date; mark a visit completed |
| `/doctor/records` | All medical records written by this doctor |
| `/doctor/records/new/[appointmentId]` | Write a record for a confirmed appointment |
| `/doctor/records/[id]` | View and edit a record |
| `/doctor/profile` | Prefilled from `GET /doctor/profile`: name, specialization, experience, phone, date of birth. Update them or change password |

Admin (`/admin`, role: admin)

| Route | What it does |
| --- | --- |
| `/admin` | Overview: today's bookings by status, quick links |
| `/admin/appointments` | Day review: confirm or cancel each request, plus one-person history lookup by email |
| `/admin/doctors` | Create a doctor account, then confirm it with the OTP |
| `/admin/search` | Search doctors or patients by name, email or phone |
| `/admin/records` | Filter medical records by record id, doctor id or patient id |
| `/admin/ratings` | Every rating, delete one |
| `/admin/profile` | Profile and cover pictures, loaded from `GET /admin/profile` |

## 5. How auth is handled

- Login hits the role's own endpoint (`/auth-user/login-user`, `/auth-doctor/login-doctor`, `/auth-admin/login-admin`) and stores `accesstoken`, `refreshtoken`, the role, the user id, the email and the display name in `localStorage` under `medibook.session.v1`.
- Every protected request sends `Authorization: Bearer <accesstoken>`.
- Sign-out is the one exception: `/auth-user/signout-user`, `/auth-doctor/signout-Doctor` and `/auth-admin/signout-admin` read the raw `accesstoken` and `refreshtoken` **headers**, not `Authorization`. The client sends both headers explicitly, then clears the session.
- Each workspace is wrapped in a role guard: opening `/admin/...` as a patient redirects to `/login`, and the guard also reacts to a 400 "please login first" from the API (expired or blacklisted token).
- There is no token-refresh endpoint in the backend, so the app does not try to refresh. When the access token expires, the user is sent back to `/login`.

## 6. Endpoints used (nothing invented)

Auth

| Method | Path | Auth | Body / query |
| --- | --- | --- | --- |
| POST | `/auth-user/signUp-user` | none | `patientName, email, DOB, gender, password, phone, bloodtype` |
| POST | `/auth-user/confirm-email` | none | `email, otp` |
| POST | `/auth-user/resend-otp` | none | `email` |
| POST | `/auth-user/login-user` | none | `email, password` |
| POST | `/auth-user/forget-password` | none | `email` |
| PUT | `/auth-user/reset-password` | none | `email, otp, newpassword, confirmpassword` |
| POST | `/auth-user/signout-user` | headers `accesstoken`, `refreshtoken` | - |
| POST | `/auth-doctor/login-doctor` | none | `email, password` |
| POST | `/auth-doctor/signout-Doctor` | headers `accesstoken`, `refreshtoken` | - |
| POST | `/auth-admin/login-admin` | none | `email, password` |
| POST | `/auth-admin/signout-admin` | headers `accesstoken`, `refreshtoken` | - |

Doctors and patients

| Method | Path | Auth | Body / query |
| --- | --- | --- | --- |
| GET | `/doctor/doctors` | none | - |
| GET | `/user/get-all-doctors` | patient | - |
| GET | `/doctor/profile` | doctor | - (password and OTP fields excluded) |
| PUT | `/doctor/update-profile-data` | doctor | `doctorName, phone, DOB, specialization, experienceYears` |
| PUT | `/doctor/update-password` | doctor | `oldpassword, newpassword, confirmpassword` |
| GET | `/doctor/get-All-Appointment-In-day` | doctor | `?dateTime=yyyy-MM-dd` |
| PATCH | `/doctor/completed-appointmentStatus/:appointmentId` | doctor | - |
| GET | `/user/profile` | patient | - (no phone: stored hashed) |
| PATCH | `/user/update-patient-profile` | patient | `patientName, newemail, phone, DOB, bloodtype` |
| PUT | `/user/update-patient-password` | patient | `oldpassword, newpassword, confirmpassword` |
| POST | `/user/Appointment-Booking` | patient | `doctor_id, dateTime ("dd-MM-yyyy hh:mm a"), timezone, appointmenttype` |
| PATCH | `/user/Modify-Booking-Date` | patient | `appointmentid, newDateTime, timezone` |
| DELETE | `/user/Cancellation` | patient | `appointmentid` (in the body) |
| GET | `/user/get-all-appointments` | patient | - |
| POST | `/user/upload-profile-picture-cloud`, `/user/upload-cover-picture-cloud` | patient | multipart `profile` / `cover`, JPEG only |
| DELETE | `/user/delete-profile-picture-cloud`, `/user/delete-cover-picture-cloud` | patient | - |
| POST/DELETE | `/admin/upload-profile-picture-cloud`, `/admin/upload-cover-picture-cloud`, `/admin/delete-profile-picture-cloud`, `/admin/delete-cover-picture-cloud` | admin | same as the patient pair |

Admin

| Method | Path | Auth | Body / query |
| --- | --- | --- | --- |
| GET | `/admin/profile` | admin | - (password excluded) |
| POST | `/admin/admin-create-doctor-account` | admin | `doctorName, email, password, phone, specialization, experienceYears, DOB, gender` |
| POST | `/admin/confirm-doctor-account` | admin | `email, otp` |
| GET | `/admin/getAllAppointmentInday` | admin | `?dateTime=yyyy-MM-dd` |
| PUT | `/admin/Booking-Review/:appointmentId` | admin | `states: "confirmed"` or `"canceld"`, `message` |
| GET | `/admin/findAppointmentDoctor` | admin | `?email=` |
| GET | `/admin/findAppointmentpatient` | admin | `?email=` |
| GET | `/admin/Search-for-a-doctor-or-patient` | admin | `?query=&role=doctor` or `role=Patient` |

Medical records, ratings, files

| Method | Path | Auth | Body / query |
| --- | --- | --- | --- |
| POST | `/MedicalHistory/create-medical-history/:appointment_id` | doctor | `notes, diagnosis, medications[], requestedTests[]` |
| PUT | `/MedicalHistory/update-medical-history/:MedicalHistoryid` | doctor | partial of the above |
| GET | `/MedicalHistory/find-medical-history/:id` | doctor | - |
| GET | `/MedicalHistory/find-all-medical-history` | doctor | - |
| GET | `/MedicalHistory/patient-medical-history/:id` | patient | - |
| GET | `/MedicalHistory/patient-All-medical-history` | patient | - |
| GET | `/MedicalHistory/admin-medical-history` | admin | `?MedicalHistory_id=&doctor_id=&patient_id=` |
| POST | `/Rating/add-rating/:doctor_id` | patient | `rating, comment` |
| GET | `/Rating/get-all-rating-doctor/:doctorid` | none | - |
| GET | `/Rating/get-all-rating` | admin | - |
| DELETE | `/Rating/delete-rating/:ratingid` | admin | - |
| POST | `/AppointmentFiles/upload-files-to-appoiment` | patient | multipart `Appointmentid, fileType, files[]` (max 5, JPEG) |

## 7. Backend behaviour the UI works around

These are real limits in the current API. The frontend does not hide them; it states them where the user will hit them.

1. **Booking only accepts the year 2025.** `CheckBookingDates` rejects any `dateTime` whose year is not 2025. The booking and reschedule forms default to today and show the backend's error if it comes back. Accepting any future date fixes it.
2. **One appointment per patient-doctor pair.** `Appointment-Booking` uses `findOrCreate` on `{patient_id, doctor_id}`, so booking the same doctor twice reuses the existing row. Reschedule is the only way to change it.
3. **The signed-in profile has a read endpoint only after this patch.** `GET /doctor/profile`, `/user/profile` and `/admin/profile` were added to the backend; the three profile pages prefill from them and fall back to an empty edit-only form when the request fails. `GET /user/profile` returns no phone, because the patient phone is stored as a bcrypt hash.
4. **Uploaded appointment files cannot be listed.** `/AppointmentFiles` only has upload, so `/app/appointments/[id]/files` confirms the upload and says the files are with the clinic instead of listing them.
5. **`GET /doctor/doctors` returns password hashes.** The frontend maps only the fields it needs and never renders that field. The endpoint should return a public projection.
6. **The doctor day view has no patient names.** `get-All-Appointment-In-day` returns appointments without patient names, so the doctor screen shows the appointment id and time and links to the record rather than the person.
7. **The ratings endpoint returns 400 when a doctor has no ratings.** The frontend treats that case as an empty list.
8. **Admin search takes `role=doctor` or `role=Patient`** (capital P). The form sends exactly those values.
9. **Status vocabulary is `pending`, `confirmed`, `canceld`, `completed`.** `canceld` is spelled that way in the API; the UI shows "Cancelled".
10. **Doctor `update-profile-data`** references an undefined `patient` variable and an undefined `emitter` in `doctor.service.js`, so the request can fail server-side. The form shows the error it gets back.
11. **A missing or blacklisted token returns 400, not 401.** The client treats a 400 whose message mentions login as "session over" and redirects.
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

Patient phone numbers are stored hashed by the backend, so admin lists show masked values.

## Theme switcher (light, dark, system)

- Three-state control in `src/components/layout/theme-switcher.tsx`: Light, Dark, System. Default on a first visit is System.
- State lives in `src/lib/theme.tsx` (`ThemeProvider`, `useTheme`). The choice is stored in `localStorage` under `medibook.theme`. While on System the app follows the OS setting live, and other open tabs stay in sync.
- No white flash: a tiny inline script in `<head>` (`THEME_INIT_SCRIPT`) sets the `dark` class on `<html>` before first paint.
- Tailwind uses `darkMode: 'class'`. Colours are CSS variables declared in `src/app/globals.css` (`:root` for light, `.dark` for dark) and mapped in `tailwind.config.ts` (`slate`, `ink`, `page`, `surface`, `tint`, `panel`, `brand-50/100/200`). Light values are the old ones, so light mode looks the same.
- Added tokens: `bg-surface` replaces `bg-white`, `bg-page` replaces `bg-[#f6f8f9]`, `bg-panel` replaces `bg-ink` (always-dark panels). Use these for new components and dark mode works without `dark:` classes.
- The switcher sits in the public header (and mobile menu), the app sidebar and mobile top bar (patient, doctor, admin), and the sign-in/register screens.
