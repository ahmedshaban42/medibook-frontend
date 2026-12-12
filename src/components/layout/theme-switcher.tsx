'use client';

import { useEffect, useRef, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/format';
import { useTheme, type ThemeChoice } from '@/lib/theme';
import { useT } from '@/i18n';

const OPTIONS: { value: ThemeChoice; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

/** Three-state theme control: light, dark, or follow the operating system. */
export function ThemeSwitcher({ compact = false, className }: { compact?: boolean; className?: string }) {
  const t = useT();
  const { theme, setTheme } = useTheme();
  // The stored choice is only known on the client; render the default until mounted to keep hydration clean.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const active = mounted ? theme : 'system';
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + OPTIONS.length) % OPTIONS.length;
    setTheme(OPTIONS[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={t('Colour theme')}
      className={cn('inline-flex items-center gap-0.5 rounded-xl bg-slate-100 p-0.5 ring-1 ring-slate-200/70', className)}
    >
      {OPTIONS.map(({ value, label, icon: Icon }, index) => {
        const selected = active === value;
        const title = t('{mode} theme', { mode: t(label) });
        return (
          <button
            key={value}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={title}
            title={title}
            tabIndex={selected ? 0 : -1}
            onClick={() => setTheme(value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              'inline-flex items-center justify-center gap-1 rounded-[10px] text-[12px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50',
              compact ? 'h-7 w-7' : 'h-8 min-w-0 flex-1 px-1.5',
              selected ? 'bg-surface text-brand-700 shadow-sm ring-1 ring-slate-200/80' : 'text-slate-500 hover:text-ink',
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {compact ? null : <span>{t(label)}</span>}
          </button>
        );
      })}
    </div>
  );
}
