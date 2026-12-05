import { AppShell } from '@/components/layout/app-shell';
import { RequireRole } from '@/components/layout/require-role';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole role="admin">
      <AppShell role="admin">{children}</AppShell>
    </RequireRole>
  );
}
