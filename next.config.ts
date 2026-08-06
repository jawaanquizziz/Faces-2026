import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    '192.168.0.116',
    '192.168.0.116:3000',
    '192.168.0.*',
    '192.168.56.1',
    'localhost:3000'
  ]
};

export default nextConfig;
