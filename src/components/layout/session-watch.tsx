'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { readSession } from '@/lib/session';

/** Turns the API's "plasse login frist" answer into a clean sign-out. */
export function SessionWatch() {
  const { logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handler = async () => {
      if (!readSession()) return;
      await logout(false);
      router.replace(`/login?expired=1&next=${encodeURIComponent(pathname)}`);
    };
    window.addEventListener('medibook:session-expired', handler);
    return () => window.removeEventListener('medibook:session-expired', handler);
  }, [logout, router, pathname]);

  return null;
}
