export default function manifest() {
  return {
    name: '안전나침반',
    short_name: '안전나침반',
    description: '일터 안전 자가진단, 개선 체크리스트, 재진단',
    lang: 'ko',
    start_url: '/',
    display: 'standalone',
    background_color: '#f1f7fc',
    theme_color: '#102b48',
    icons: [
      { src: '/brand/safety-compass-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/brand/safety-compass-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  };
}
