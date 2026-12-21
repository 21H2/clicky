import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync } from 'node:fs'
import { notices } from './scripts/notices'
import { localDownloads } from './scripts/dev-api'
export default defineConfig(({ mode }) => {
  const offline = mode === 'offline'
  return {
    plugins: [
      tailwind(),
      localDownloads(),
      ...(offline
        ? [
            viteSingleFile(),
            {
              name: 'clicky-notices',
              transformIndexHtml(html: string) {
                const legal = notices().replaceAll('&', '&amp;').replaceAll('<', '&lt;')
                return html.replace(
                  '</body>',
                  () => '<pre hidden id="notices">' + legal + '</pre></body>',
                )
              },
            },
          ]
        : []),
    ],
    define: {
      __OFFLINE__: offline,
      __ARCHIVE__: JSON.stringify(
        offline
          ? 'data:application/gzip;base64,' + readFileSync('public/clicky.tgz').toString('base64')
          : '/clicky.tgz',
      ),
    },
    build: {
      outDir: offline ? 'offline' : '.build/web',
      copyPublicDir: false,
      assetsInlineLimit: offline ? 1000000 : 1000,
    },
    preview: { port: 5273 },
  }
})
