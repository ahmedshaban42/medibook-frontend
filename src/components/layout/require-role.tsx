'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { ROLE_HOME } from '@/lib/session';
import type { Role } from '@/lib/types';

/**
 * Client-side guard. Tokens live in localStorage and the API has no cookie
 * session, so protection happens here rather than in middleware.
 */
export function RequireRole({ role, children }: { role: Role; children: React.ReactNode }) {
  const { session, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready) return;
    if (!session) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (session.role !== role) {
      router.replace(ROLE_HOME[session.role]);
    }
  }, [ready, session, role, router, pathname]);

  if (!ready || !session || session.role !== role) {
    return (
      <div className="shell py-16">
        <div className="mx-auto max-w-md space-y-3">
          <div className="skeleton h-6 w-40" />
          <div className="skeleton h-24 w-full rounded-2xl" />
          <div className="skeleton h-24 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
