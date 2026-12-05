import Link from 'next/link';
import { Activity } from 'lucide-react';
import { cn } from '@/lib/format';

export function Brand({ href = '/', compact = false, className }: { href?: string; compact?: boolean; className?: string }) {
  return (
    <Link href={href} className={cn('group inline-flex items-center gap-2.5', className)}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-700 text-white shadow-soft transition group-hover:bg-brand-800">
        <Activity className="h-[18px] w-[18px]" strokeWidth={2.4} />
      </span>
      {compact ? null : (
        <span className="text-[17px] font-bold tracking-tight text-ink">
          Medi<span className="text-brand-700">Book</span>
        </span>
      )}
    </Link>
  );
}
