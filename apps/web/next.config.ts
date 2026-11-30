import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  agentRules: false,
  // Geliştirme örneklerinde dar ekrandaki ana eylemi örtmesin.
  devIndicators: false,
};

export default nextConfig;
