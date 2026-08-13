import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://faces2026.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/guide', '/auth'],
        disallow: [
          '/api/',
          '/oauthcouncil',
          '/oauthcouncil/',
          '/offline',
          '/offline/',
          '/profile',
          '/profile/',
          '/*?*',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
