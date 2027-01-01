import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  async redirects() {
    return [
      { source: '/login', destination: '/', permanent: false },
      { source: '/emails', destination: '/desk', permanent: false },
      { source: '/emails/:id', destination: '/desk?letter=:id', permanent: false },
      { source: '/analytics', destination: '/quality', permanent: false },
    ];
  },
};

export default nextConfig;
