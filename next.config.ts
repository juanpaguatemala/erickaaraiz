import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // 75 para fotos de productos; 92 para portadas con texto (se ven nítidas).
    qualities: [75, 92],
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: 'media.base44.com' },
      { protocol: 'https', hostname: '**.comprayagt.com' },
    ],
  },
};

export default nextConfig;
