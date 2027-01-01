import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

initOpenNextCloudflareForDev(); // gives `next dev` a local photo bucket

// Without these a build on Cloudflare would work, but show the first copy of the content and a wrong address.
if (process.env.WORKERS_CI && !(process.env.MONGODB_URI && process.env.SITE_URL)) throw new Error('Set MONGODB_URI and SITE_URL in Settings > Build > Build variables and secrets.');

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  env: { SITE_URL: process.env.SITE_URL || 'http://localhost:3000' },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
        ],
      },
    ];
  },
};

export default nextConfig;
