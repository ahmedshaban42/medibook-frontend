import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  ClipboardList,
  FileText,
  Lock,
  ShieldCheck,
  Star,
  Stethoscope,
  UserRound,
  Video,
} from 'lucide-react';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';

const features = [
  {
    icon: <BadgeCheck className="h-5 w-5" />,
    title: 'Verified accounts',
    body: 'Patients confirm their email with a one-time code before they can sign in. Doctor accounts are created and verified by an admin.',
  },
  {
    icon: <CalendarCheck2 className="h-5 w-5" />,
    title: 'Conflict-free scheduling',
    body: 'A doctor never gets two appointments within 30 minutes, and no more than five in a day. Bookings are limited to 8 AM – 7:30 PM.',
  },
  {
    icon: <Video className="h-5 w-5" />,
    title: 'In person or by video',
    body: 'Choose a video visit and a Zoom meeting is created automatically, with the join link emailed to the patient.',
  },
  {
    icon: <ClipboardList className="h-5 w-5" />,
    title: 'One record per visit',
    body: 'After a confirmed appointment the doctor writes the diagnosis, medications and requested tests. One record, no duplicates.',
  },
  {
    icon: <FileText className="h-5 w-5" />,
    title: 'Prescriptions as PDF',
    body: 'Every record is rendered to a prescription PDF and emailed to the patient the moment it is saved.',
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: 'Role-based access',
    body: 'Patients see their own history, doctors see the visits they wrote, admins review bookings. Every route is authorised server-side.',
  },
];

const roles = [
  {
    icon: <UserRound className="h-5 w-5" />,
    title: 'For patients',
    points: ['Browse doctors by specialty', 'Book, reschedule or cancel', 'Attach x-rays and lab results', 'Download-ready prescriptions'],
    href: '/register',
    cta: 'Create a patient account',
  },
  {
    icon: <Stethoscope className="h-5 w-5" />,
    title: 'For doctors',
    points: ['See the day at a glance', 'Close visits as completed', 'Write and update records', 'Upload a profile photo'],
    href: '/login?role=doctor',
    cta: 'Doctor sign in',
  },
  {
    icon: <Lock className="h-5 w-5" />,
    title: 'For admins',
    points: ['Create doctor accounts', 'Confirm or cancel bookings', 'Search patients and doctors', 'Review every rating'],
    href: '/login?role=admin',
    cta: 'Admin sign in',
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-slate-200/70 bg-surface">
          <div className="pointer-events-none absolute inset-0 grid-paper opacity-70" />
          <div className="pointer-events-none absolute -right-32 -top-40 h-[420px] w-[420px] rounded-full bg-brand-100 blur-3xl" />
          <div className="shell relative grid items-center gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[12px] font-semibold text-brand-800">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                Appointments, records and prescriptions in one place
              </span>
              <h1 className="mt-5 text-[34px] font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
                Book the right doctor.
                <br />
                <span className="text-brand-700">Keep every record.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                MediBook connects patients, doctors and clinic staff on one schedule. Patients book in seconds, admins keep the day under
                control, and every visit ends with a prescription the patient can keep.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/doctors" className="btn-primary">
                  Find a doctor
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/register" className="btn-secondary">
                  Create an account
                </Link>
              </div>
              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-200 pt-6">
                {[
                  ['8 AM – 7:30 PM', 'booking window'],
                  ['30 min', 'minimum gap'],
                  ['5 / day', 'per doctor'],
                ].map(([value, label]) => (
                  <div key={label}>
                    <dt className="whitespace-nowrap text-[15px] font-bold tabular-nums text-ink sm:text-lg">{value}</dt>
                    <dd className="text-[12px] uppercase tracking-wide text-slate-500">{label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative mx-auto w-full max-w-md">
              <div className="card relative z-10 overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">SM</span>
                    <div>
                      <p className="text-[13px] font-semibold text-ink">Dr. Salma Mansour</p>
                      <p className="text-[12px] text-slate-500">Cardiology · 12 yrs</p>
                    </div>
                  </div>
                  <span className="badge bg-brand-50 text-brand-700 ring-brand-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                    Confirmed
                  </span>
                </div>
                <div className="space-y-3 px-5 py-4">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-slate-500">Date</span>
                    <span className="font-semibold text-ink">Mon, 12 Oct · 10:30 AM</span>
                  </div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-slate-500">Type</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                      <Video className="h-3.5 w-3.5 text-brand-600" /> Video visit
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-slate-500">Reference</span>
                    <span className="font-mono text-[12px] text-slate-600">#APT-1042</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <p className="text-[12px] text-slate-600">Rated 4.8 by 126 patients</p>
                </div>
              </div>

              <div className="card mt-4 flex items-center gap-3 px-4 py-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-700 text-white">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold text-ink">Prescription sent</p>
                  <p className="truncate text-[11px] text-slate-500">prescription-1042.pdf · emailed on save</p>
                </div>
                <span className="badge bg-brand-50 text-brand-700 ring-brand-200">PDF</span>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200/70 bg-page py-16">
          <div className="shell">
            <div className="max-w-2xl">
              <p className="eyebrow">What is inside</p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Everything a small clinic actually needs</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Not a booking widget bolted onto a website: a full workflow from the first request to the signed prescription.
              </p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.title} className="card card-hover p-5">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                    {feature.icon}
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold">{feature.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{feature.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-b border-slate-200/70 bg-surface py-16">
          <div className="shell">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <p className="eyebrow">How it works</p>
                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Three steps, one schedule</h2>
              </div>
              <Link href="/doctors" className="btn-secondary btn-sm">
                Browse the directory
              </Link>
            </div>
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                ['Request a time', 'Pick a doctor, a date and a slot between 8 AM and 7:30 PM. Your request lands as pending.'],
                ['The clinic confirms', 'An admin reviews the request and confirms it, or cancels with a reason. You get an email either way.'],
                ['Visit and keep the record', 'Show up or join the Zoom call. The doctor writes the record and the prescription arrives by email.'],
              ].map(([title, body], index) => (
                <li key={title} className="relative rounded-2xl border border-slate-200 bg-tint p-5">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-panel text-[13px] font-bold text-white">{index + 1}</span>
                  <h3 className="mt-4 text-[15px] font-semibold">{title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="roles" className="bg-page py-16">
          <div className="shell">
            <div className="max-w-2xl">
              <p className="eyebrow">One platform, three workspaces</p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Sign in where you belong</h2>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {roles.map((role) => (
                <div key={role.title} className="card flex flex-col p-6">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-panel text-white">{role.icon}</span>
                  <h3 className="mt-4 text-[15px] font-semibold">{role.title}</h3>
                  <ul className="mt-3 flex-1 space-y-2">
                    {role.points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-[13px] text-slate-600">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link href={role.href} className="btn-secondary mt-6 w-full">
                    {role.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-surface py-16">
          <div className="shell">
            <div className="relative overflow-hidden rounded-3xl bg-panel px-6 py-12 sm:px-12">
              <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-600/30 blur-3xl" />
              <div className="relative flex flex-wrap items-center justify-between gap-6">
                <div className="max-w-xl">
                  <h2 className="text-2xl font-bold text-white sm:text-3xl">Ready when your clinic is</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#cbd5e1]">
                    Create a patient account in a minute, or ask your administrator for a doctor account.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/register" className="btn bg-[#ffffff] text-[#0b1523] hover:bg-[#f1f5f9]">
                    Create an account
                  </Link>
                  <Link href="/doctors" className="btn border border-white/25 text-white hover:bg-white/10">
                    See the doctors
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
