import { AppShell } from '@/components/layout/app-shell';
import { RequireRole } from '@/components/layout/require-role';

export default function PatientLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole role="patient">
      <AppShell role="patient">{children}</AppShell>
    </RequireRole>
  );
}
