import path from 'path';

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob:",
      "connect-src 'self' https://*.supabase.co",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/docs/finance/token-emissions',
        destination: '/docs/send-token/token-emissions',
        permanent: true,
      },
      {
        source: '/docs/send-safe/send-connect',
        destination: '/docs/send-connect/overview',
        permanent: true,
      },
      {
        source: '/docs/features/:path*',
        destination: '/docs/send-mobile-apps/overview',
        permanent: true,
      },
      {
        source: '/docs/features',
        destination: '/docs/send-mobile-apps/overview',
        permanent: true,
      },
      {
        source: '/docs/send-mobile-apps/features',
        destination: '/docs/send-mobile-apps/overview',
        permanent: true,
      },
      {
        source: '/docs/welcome/problem-statement',
        destination: '/docs/welcome/send-overview',
        permanent: true,
      },
      {
        source: '/docs/welcome/mission-vision-values',
        destination: '/docs/welcome/send-overview',
        permanent: true,
      },
      {
        source: '/docs/pool-party/:path*',
        destination: '/',
        permanent: false,
      },
      {
        source: '/docs/pool-party',
        destination: '/',
        permanent: false,
      },
      {
        source: '/docs/miscellaneous/roadmap',
        destination: '/docs/miscellaneous/shipped',
        permanent: true,
      },
      {
        source: '/docs/legal/licenses',
        destination: '/docs/legal/disclaimer',
        permanent: true,
      },
      {
        source: '/docs/legal/terms-of-service',
        destination: '/docs/legal/terms-of-use',
        permanent: true,
      },
      {
        source: '/docs/finance/multisigs',
        destination: '/docs/finance',
        permanent: true,
      },
      {
        source: '/docs/finance/treasury',
        destination: '/docs/finance',
        permanent: true,
      },
      {
        source: '/docs/miscellaneous/whats-new',
        destination: '/docs/miscellaneous',
        permanent: true,
      },
      {
        source: '/docs/miscellaneous/send-metrics',
        destination: '/docs/miscellaneous',
        permanent: true,
      },
      {
        source: '/docs/miscellaneous/intellectual-property',
        destination: '/docs/miscellaneous',
        permanent: true,
      },
      {
        source: '/docs/miscellaneous/send-contract-addresses',
        destination: '/docs/miscellaneous',
        permanent: true,
      },
      {
        source: '/docs/miscellaneous/glossary',
        destination: '/docs/miscellaneous',
        permanent: true,
      },
    ];
  },
  webpack: (config) => {
    config.resolve = config.resolve || {};
    config.resolve.alias = config.resolve.alias || {};
    config.resolve.alias['nextra/components'] = path.join(process.cwd(), 'components/mdx/nextra.js');
    return config;
  }
};

export default nextConfig;
