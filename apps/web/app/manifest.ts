import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Tellboss Personel', short_name: 'Tellboss', start_url: '/staff', scope: '/',
    display: 'standalone', background_color: '#f5f5fa', theme_color: '#3656c9',
    icons: [
      { src: '/tellboss-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/tellboss-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
