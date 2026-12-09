/** @type {import('next').NextConfig} */
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';
const apiOrigin = apiUrl ? new URL(apiUrl).origin : '';
if (!apiOrigin) {
  console.warn('[csp] NEXT_PUBLIC_API_URL is not set at build time: connect-src will only allow this origin');
}

// Report-Only first: the browser logs violations but blocks nothing.
// After a clean console, rename the key to 'Content-Security-Policy'.
const CSP_HEADER = 'Content-Security-Policy-Report-Only';

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com",
  ["connect-src", "'self'", apiOrigin].filter(Boolean).join(' '),
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [{ key: CSP_HEADER, value: csp }],
      },
    ];
  },
};

export default nextConfig;
