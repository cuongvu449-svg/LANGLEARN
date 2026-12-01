// next.config.js
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/.*\/api\/vocabulary/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'api-vocabulary',
        expiration: { maxEntries: 200, maxAgeSeconds: 86400 },
      },
    },
    {
      // Cache audio từ Cloudflare R2
      urlPattern: /^https:\/\/.*\.r2\.dev\/.*\.(mp3|ogg|wav)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'audio-cache',
        expiration: { maxEntries: 50, maxAgeSeconds: 604800 },
      },
    },
    {
      urlPattern: /^\/(dashboard|vocabulary|grammar|listening|reading)/,
      handler: 'StaleWhileRevalidate',
      options: { cacheName: 'pages-cache' },
    },
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: '*.r2.dev' },
      { protocol: 'https', hostname: 'api.dicebear.com' },
    ],
  },
  experimental: {
    serverComponentsExternalPackages: ['@supabase/ssr'],
  },
};

module.exports = withPWA(nextConfig);
