import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // `?with=` and `?a=…&b=…` only pick the ranker's first pair. Each is a copy of its board
      // (canonical to it), and every item and matchup page links one, so crawlers would fetch
      // thousands of copies. Preview images (`opengraph-image?<hash>`) stay allowed.
      disallow: ['/api/', '/admin', '/*?with=', '/*?a='],
    },
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
