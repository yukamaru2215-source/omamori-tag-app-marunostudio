/** @type {import('next').NextConfig} */
const swRouteHeaders = [
  {
    source: '/sw.js',
    headers: [
      {
        key: 'Content-Type',
        value: 'application/javascript; charset=utf-8',
      },
      {
        key: 'Cache-Control',
        value: 'no-cache, no-store, must-revalidate',
      },
      {
        key: 'Service-Worker-Allowed',
        value: '/',
      },
    ],
  },
]

// 声のキーホルダー専用のアドレス koe.marunostudio.com
// koe.marunostudio.com/abc123def456 → 中では /koe/abc123def456 を見せる
const KOE_HOST = [{ type: 'host', value: 'koe.marunostudio.com' }]

const nextConfig = {
  headers: () => swRouteHeaders,
  rewrites: async () => ({
    beforeFiles: [
      { source: '/', has: KOE_HOST, destination: '/koe' },
      { source: '/:id([0-9a-f]{12})', has: KOE_HOST, destination: '/koe/:id' },
    ],
  }),
  // koe のアドレスでは、おまもりタグの画面は出さない
  redirects: async () => [
    {
      source: '/:path((?!koe|api|_next|[0-9a-f]{12}$|favicon|icon|apple-icon|manifest).+)',
      has: KOE_HOST,
      destination: 'https://koe.marunostudio.com/',
      permanent: false,
    },
  ],
}

module.exports = nextConfig
