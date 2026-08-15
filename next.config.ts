import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins: [
    '192.168.0.116',
    '192.168.0.116:3000',
    '192.168.0.*',
    '192.168.56.1',
    '192.168.29.18',
    '192.168.29.18:3000',
    '192.168.29.*',
    'localhost:3000'
  ],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(self), usb=(), interest-cohort=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // Scripts: self + inline (Next.js requires unsafe-inline for hydration)
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com",
              // Styles: self + inline (Tailwind CSS)
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              // Fonts
              "font-src 'self' https://fonts.gstatic.com data:",
              // Images
              "img-src 'self' data: blob: https:",
              // Connect (API calls, Supabase, Upstash, Razorpay)
              "connect-src 'self' https://*.supabase.co https://*.upstash.io https://api.razorpay.com wss://*.supabase.co",
              // Frames (Razorpay payment iframe)
              "frame-src https://api.razorpay.com https://checkout.razorpay.com",
              // Media
              "media-src 'self' blob:",
              // Workers
              "worker-src 'self' blob:",
              // Base URI
              "base-uri 'self'",
              // Form submissions
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
