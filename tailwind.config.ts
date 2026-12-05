import type { Config } from 'tailwindcss';

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: v('ink'),
        panel: v('panel'),
        page: v('page'),
        surface: v('surface'),
        tint: v('tint'),
        slate: Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((n) => [n, v(`slate-${n}`)])),
        brand: {
          50: v('brand-50'),
          100: v('brand-100'),
          200: v('brand-200'),
          300: '#73d8cb',
          400: '#3cbdb2',
          500: '#1fa199',
          600: '#12817d',
          700: '#126765',
          800: '#135253',
          900: '#134545',
        },
        accent: { 400: '#fbbf24', 500: '#f59e0b' },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(11,21,35,0.04), 0 8px 24px -12px rgba(11,21,35,0.18)',
        lift: '0 2px 4px rgba(11,21,35,0.04), 0 18px 40px -18px rgba(11,21,35,0.28)',
      },
      borderRadius: { xl2: '1.125rem' },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
