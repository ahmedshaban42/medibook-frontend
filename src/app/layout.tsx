import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Cairo } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import { ThemeProvider, THEME_INIT_SCRIPT } from '@/lib/theme';
import { SessionWatch } from '@/components/layout/session-watch';
import { I18nProvider } from '@/i18n';
import { DEFAULT_LOCALE, dirOf, isLocale, LOCALE_COOKIE, setActiveLocale, type Locale } from '@/i18n/locale';

const cairo = Cairo({ subsets: ['arabic', 'latin'], weight: ['400', '600', '700'], display: 'swap', variable: '--font-arabic' });

async function readLocale(): Promise<Locale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await readLocale();
  if (locale === 'ar') {
    return {
      title: {
        default: 'MediBook — احجز عند دكتور وكل ملفاتك الطبية في مكان واحد',
        template: '%s · MediBook',
      },
      description:
        'MediBook منصة مواعيد طبية: المريض يحجز مع دكاترة موثّقين، الإدارة تأكد الحجز، والدكتور ينشر الروشتة PDF في ملفك.',
    };
  }
  return {
    title: {
      default: 'MediBook — book doctors and keep every record in one place',
      template: '%s · MediBook',
    },
    description:
      'MediBook is a medical appointment platform: patients book with verified doctors, admins confirm bookings, and doctors publish prescriptions as PDFs.',
  };
}

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f8f9' },
    { media: '(prefers-color-scheme: dark)', color: '#090f17' },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await readLocale();
  setActiveLocale(locale);

  return (
    <html lang={locale} dir={dirOf(locale)} className={cairo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>
          <I18nProvider initialLocale={locale}>
            <AuthProvider>
              <SessionWatch />
              {children}
            </AuthProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
