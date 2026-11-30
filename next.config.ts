import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: 'media.base44.com' },
      { protocol: 'https', hostname: '**.comprayagt.com' },
    ],
  },
};

export default nextConfig;
