import { AppShell } from '@/components/layout/app-shell';
import { RequireRole } from '@/components/layout/require-role';

export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole role="doctor">
      <AppShell role="doctor">{children}</AppShell>
    </RequireRole>
  );
}
