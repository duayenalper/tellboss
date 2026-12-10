import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { resolveIosApiOrigin } from './ios-api-origin.ts'

export default defineConfig(({ mode }) => {
  // Shell never connects to an API; staging is explicitly selected by the operator.
  // Web builds retain the original VITE_API_BASE / same-origin proxy behavior.
  if (mode.startsWith('ios-') && mode !== 'ios-shell' && mode !== 'ios-staging') {
    throw new Error('Native release is not approved; use ios-shell or ios-staging')
  }
  const native = mode === 'ios-shell' || mode === 'ios-staging'
  const apiOrigin = mode === 'ios-staging' ? resolveIosApiOrigin(process.env.TELLBOSS_IOS_API_ORIGIN) : ''
  return {
    plugins: [react(), ...(native ? [{
      name: 'tellboss-ios-offline-fonts',
      transformIndexHtml: (html: string) => html.replace(/<link\b[^>]*https:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*/g, ''),
    }] : [])],
    ...(native ? { define: { 'import.meta.env.VITE_API_BASE': JSON.stringify(apiOrigin) }, build: { outDir: 'dist-ios' } } : {}),
    server: {
      port: 5175,
      proxy: {
        '/v1': {
          target: process.env.VITE_API_PROXY ?? 'http://127.0.0.1:3000',
          changeOrigin: true,
        },
      },
    },
  }
})
