'use client';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { Card, PageHeader } from '@/components/ui/surface';
import { useI18n } from '@/i18n';

/**
 * The contact shown at the bottom of the page.
 * Change these two lines when the site gets a real inbox.
 */
const CONTACT_LABEL = 'github.com/ahmedshaban42';
const CONTACT_HREF = 'https://github.com/ahmedshaban42';

type Block = { heading: string; body?: string[]; list?: string[] };

const EN: Block[] = [
  {
    heading: 'What this site is',
    body: [
      'MediBook is a demo project that shows how a clinic booking system works. It is not a clinic, a hospital or a company, and there is no staff behind it besides the developer.',
      'Some of the doctors, appointments and records you can see are sample data. Please do not enter real medical or personal information that you would not want a stranger to read.',
    ],
  },
  {
    heading: 'What is stored',
    body: ['When you use the site, these things are saved in its database:'],
    list: [
      'Patients: name, email, phone number, date of birth, gender and blood type. A password is stored only as a bcrypt hash, never as readable text.',
      'Doctors: name, email, phone number, specialty, years of experience, date of birth and gender.',
      'Appointments: which doctor, the date and time, in person or video, the status, and a Zoom link when the visit is a video one.',
      'Medical records: the diagnosis, notes, medications and requested tests a doctor writes after a visit, and the PDF prescription built from them.',
      'Uploaded files: images or documents attached to an appointment.',
      'Ratings: the score and the comment a patient leaves for a doctor.',
      'Session: after you sign in, the access token is kept in your browser local storage so the site knows who you are until it expires or you sign out.',
    ],
  },
  {
    heading: 'Who can see it',
    list: [
      'You see your own appointments, records and files after you sign in.',
      'A doctor sees the appointments booked with them and the records they wrote.',
      'Administrators can see every patient, doctor, appointment, record and uploaded file, because they confirm bookings and handle requests.',
      'Anyone visiting the site sees a doctor profile: name, specialty, years of experience, the average rating and the comments patients wrote. Patient names, emails and phone numbers are not shown on the public pages.',
      'Uploaded files are kept by Cloudinary and video visits create a meeting on Zoom, so those two services hold what is sent to them under their own terms.',
    ],
  },
  {
    heading: 'How long it is kept',
    body: [
      'There is no fixed retention period: a row stays in the database until it is deleted. Because this is a demo, the database can be reset or wiped at any time without notice, and sample data is removed as the project is cleaned up.',
    ],
  },
  {
    heading: 'Deleting or correcting your data',
    body: [
      'If you made an account and want it, your appointments or your records deleted or corrected, write to the contact below and say which account it is.',
      'There is no self-service delete button, so a request is handled by hand. A deleted medical record disappears from the site and is marked as deleted in the database instead of being shown.',
    ],
  },
  {
    heading: 'Contact',
    body: ['For anything on this page:'],
  },
];

const AR: Block[] = [
  {
    heading: 'الموقع ده إيه',
    body: [
      'MediBook مشروع تجريبي بيوضّح إزاي نظام حجز عيادة بيشتغل. هو مش عيادة ولا مستشفى ولا شركة، ومفيش فريق وراه غير صاحب المشروع.',
      'جزء من الدكاترة والمواعيد والسجلات اللي بتشوفها بيانات تجريبية. من فضلك متكتبش بيانات طبية أو شخصية حقيقية متحبّش حد غريب يقراها.',
    ],
  },
  {
    heading: 'إيه اللي بيتخزن',
    body: ['لما تستخدم الموقع، الحاجات دي بتتحفظ في قاعدة البيانات:'],
    list: [
      'المرضى: الاسم والإيميل ورقم التليفون وتاريخ الميلاد والنوع وفصيلة الدم. كلمة السر بتتخزن hash بـ bcrypt بس، مش نص مقروء.',
      'الدكاترة: الاسم والإيميل والتليفون والتخصص وسنوات الخبرة وتاريخ الميلاد والنوع.',
      'المواعيد: الدكتور والتاريخ والوقت ونوع الزيارة (في العيادة أو فيديو) وحالة الموعد، ولينك Zoom لو الزيارة فيديو.',
      'السجلات الطبية: التشخيص والملاحظات والأدوية والتحاليل المطلوبة اللي الدكتور بيكتبها بعد الزيارة، وملف الروشتة PDF المبني عليها.',
      'الملفات المرفوعة: صور أو مستندات بتترفع على الموعد.',
      'التقييمات: الدرجة والتعليق اللي المريض بيسيبه للدكتور.',
      'الجلسة: بعد الدخول، توكن الدخول بيتحفظ في local storage في المتصفح بتاعك لحد ما ينتهي أو تعمل خروج.',
    ],
  },
  {
    heading: 'مين يقدر يشوفها',
    list: [
      'إنت بتشوف مواعيدك وسجلاتك وملفاتك بعد ما تدخل.',
      'الدكتور بيشوف المواعيد المحجوزة معاه والسجلات اللي كتبها.',
      'الأدمن بيشوف كل المرضى والدكاترة والمواعيد والسجلات والملفات، لأنه هو اللي بيأكد الحجوزات وبيتابع الطلبات.',
      'أي حد بيدخل الموقع بيشوف ملف الدكتور: الاسم والتخصص وسنوات الخبرة ومتوسط التقييم والتعليقات اللي كتبها المرضى. أسماء المرضى وإيميلاتهم وتليفوناتهم مش بتظهر في الصفحات العامة.',
      'الملفات المرفوعة محفوظة عند Cloudinary، والزيارات الفيديو بتعمل اجتماع على Zoom، فالخدمتين دول عندهم اللي بيتبعتلهم حسب شروطهم.',
    ],
  },
  {
    heading: 'بتتحفظ قد إيه',
    body: [
      'مفيش مدة محددة: الصف بيفضل في قاعدة البيانات لحد ما يتمسح. وبما إن المشروع تجريبي، قاعدة البيانات ممكن تتصفّر أو تتمسح في أي وقت من غير إشعار، والبيانات التجريبية بتتشال مع تنضيف المشروع.',
    ],
  },
  {
    heading: 'حذف بياناتك أو تصحيحها',
    body: [
      'لو عملت حساب وعايز تحذف أو تصحح الحساب أو المواعيد أو السجلات، ابعت على وسيلة التواصل اللي تحت وقول الحساب إيه.',
      'مفيش زرار حذف ذاتي في الموقع، فالطلب بيتنفّذ يدويًا. السجل الطبي المحذوف بيختفي من الموقع وبيتعلّم كمحذوف في قاعدة البيانات بدل ما يتعرض.',
    ],
  },
  {
    heading: 'التواصل',
    body: ['لأي حاجة تخص الصفحة دي:'],
  },
];

export default function PrivacyPage() {
  const { locale } = useI18n();
  const ar = locale === 'ar';
  const blocks = ar ? AR : EN;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-page py-10">
        <div className="shell">
          <PageHeader
            eyebrow={ar ? 'المشروع' : 'The project'}
            title={ar ? 'الخصوصية' : 'Privacy'}
            description={
              ar
                ? 'إيه اللي الموقع بيخزنه عنك، ومين بيشوفه، وإزاي تطلب حذفه.'
                : 'What this site stores about you, who can see it, and how to ask for it to be removed.'
            }
          />

          <div className="space-y-4">
            {blocks.map((block) => (
              <Card key={block.heading} className="p-6">
                <h2 className="text-[15px] font-semibold text-ink">{block.heading}</h2>
                {block.body?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 text-[13px] leading-relaxed text-slate-600">
                    {paragraph}
                  </p>
                ))}
                {block.list ? (
                  <ul className="mt-3 space-y-2">
                    {block.list.map((item) => (
                      <li key={item} className="flex gap-2 text-[13px] leading-relaxed text-slate-600">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {block.heading === (ar ? 'التواصل' : 'Contact') ? (
                  <p className="mt-3 text-[13px]">
                    <a href={CONTACT_HREF} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 hover:underline" dir="ltr">
                      {CONTACT_LABEL}
                    </a>
                  </p>
                ) : null}
              </Card>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
