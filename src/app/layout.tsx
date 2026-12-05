import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import { ThemeProvider, THEME_INIT_SCRIPT } from '@/lib/theme';
import { SessionWatch } from '@/components/layout/session-watch';

export const metadata: Metadata = {
  title: {
    default: 'MediBook — book doctors and keep every record in one place',
    template: '%s · MediBook',
  },
  description:
    'MediBook is a medical appointment platform: patients book with verified doctors, admins confirm bookings, and doctors publish prescriptions as PDFs.',
};

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f8f9' },
    { media: '(prefers-color-scheme: dark)', color: '#090f17' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <SessionWatch />
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
