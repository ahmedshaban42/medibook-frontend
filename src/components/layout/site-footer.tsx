import Link from 'next/link';
import { Brand } from './brand';

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200/80 bg-surface">
      <div className="shell flex flex-col gap-6 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm space-y-3">
          <Brand />
          <p className="text-[13px] leading-relaxed text-slate-500">
            A medical appointment platform: patients book, admins confirm, doctors write the record. Built on a Node.js and MySQL API.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-[13px] sm:gap-12">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Patients</p>
            <Link href="/doctors" className="block text-slate-600 hover:text-brand-700">
              Browse doctors
            </Link>
            <Link href="/register" className="block text-slate-600 hover:text-brand-700">
              Create an account
            </Link>
            <Link href="/login" className="block text-slate-600 hover:text-brand-700">
              Sign in
            </Link>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Staff</p>
            <Link href="/login?role=doctor" className="block text-slate-600 hover:text-brand-700">
              Doctor sign in
            </Link>
            <Link href="/login?role=admin" className="block text-slate-600 hover:text-brand-700">
              Admin sign in
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-100 py-4">
      <p className="shell text-[12px] text-slate-400">
        MediBook · demo project for portfolio purposes only. Please do not enter real medical or personal data. Not a
        substitute for professional medical advice.
      </p>
      </div>
    </footer>
  );
}
