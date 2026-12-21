import { dirname } from 'node:path'
import { notices } from './notices.ts'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  cpSync,
  existsSync,
  readdirSync,
  renameSync,
  rmSync,
} from 'node:fs'

const origin = 'https://clicky.umesh.lol'
const read = (p) => readFileSync(p, 'utf8')
const catalog = JSON.parse(read('site/catalog.json'))
const root = '.build/web'
const write = (path, data) => {
  mkdirSync(dirname(root + '/' + path), { recursive: true })
  writeFileSync(root + '/' + path, data)
}
const copy = (file, to = file) => cpSync(file, root + '/' + to, { recursive: true })
const template = read(root + '/index.html')
const pages = [
  {
    path: '/',
    title: 'Clicky — Tactile React components with mechanical sound',
    description:
      'Try 61 presets for 17 tactile React components, from web buttons to rotary dials. Customize colors and size, copy TypeScript source or install with npm and shadcn.',
  },
  {
    path: '/controls/',
    title: 'React control gallery and installation guide | Clicky',
    description:
      'Browse 17 interactive React components and 61 presets, from buttons to aircraft levers. Preview the sounds, customize a React example and copy the code for your app.',
  },
  ...catalog.map((c) => ({
    ...c,
    path: '/components/' + c.slug + '/',
    title: c.name + ' for React — Demo, source and installation | Clicky',
  })),
]
const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  logLevel: 'error',
})
try {
  const { App } = await server.ssrLoadModule('/site/app.tsx')
  for (const page of pages) {
    const { path, title, description, slug } = page
    const url = origin + path
    const files = slug ? JSON.parse(read('public/r/' + slug + '.json')).files : []
    const html = renderToString(createElement(App, { path, files }))
    const author = { '@type': 'Person', name: 'Umesh Sharma', url: 'https://umesh.lol/' }
    const schema = {
      '@context': 'https://schema.org',
      '@type': slug ? 'TechArticle' : path === '/' ? 'SoftwareSourceCode' : 'CollectionPage',
      name: page.name || title,
      url,
      description,
      image: origin + '/social.png',
      author,
      license: 'https://opensource.org/license/mit',
      ...(slug
        ? {
            headline: title,
            about: { '@type': 'SoftwareSourceCode', name: page.name, programmingLanguage: 'TypeScript' },
          }
        : path === '/'
          ? {
              programmingLanguage: 'TypeScript',
              codeRepository: 'https://github.com/21H2/clicky',
              runtimePlatform: 'React',
              downloadUrl: origin + '/clicky.tgz',
              installUrl: 'https://www.npmjs.com/package/@mushe/clicky',
            }
          : {
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: catalog.map(({ name, slug }, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  name,
                  url: origin + '/components/' + slug + '/',
                })),
              },
            }),
    }
    const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
    const meta = {
      description,
      author: author.name,
      robots: 'index,follow,max-image-preview:large',
      'theme-color': '#ffffff',
      'og:type': slug ? 'article' : 'website',
      'og:title': title,
      'og:description': description,
      'og:url': url,
      'og:site_name': 'Clicky',
      'og:locale': 'en_US',
      'og:image': schema.image,
      'og:image:type': 'image/png',
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': 'Clicky tactile React controls with a metal dial, keycaps and arcade buttons',
      'twitter:card': 'summary_large_image',
      'twitter:title': title,
      'twitter:description': description,
      'twitter:image': schema.image,
      'twitter:image:alt': 'Clicky tactile controls for React',
    }
    const font = readdirSync(root + '/assets').find(
      (n) => n.startsWith('geist-latin-') && n.endsWith('.woff2'),
    )
    const head = [
      '<title>' + esc(title) + '</title>',
      '<link rel="canonical" href="' + url + '">',
      font
        ? '<link rel="preload" as="font" type="font/woff2" href="/assets/' + font + '" crossorigin>'
        : '',
      ...Object.entries(meta).map(
        ([n, v]) =>
          '<meta ' + (n.startsWith('og:') ? 'property' : 'name') + '="' + n + '" content="' + esc(v) + '">',
      ),
      '<script type="application/ld+json">' +
        JSON.stringify(schema).replaceAll('<', '\\u003c') +
        '</script>',
      '<noscript><style>#examples [style], #showcase [style], footer [style]:not([aria-hidden]){opacity:1!important;filter:none!important} .hero *{animation:none!important}</style></noscript>',
    ].join('\n')
    write(
      path.slice(1) + 'index.html',
      template
        .replace(/<title>[\s\S]*?<meta\s+name="description"[^>]*>/, () => head)
        .replace('<div id="root"></div>', () => '<div id="root">' + html + '</div>'),
    )
  }
} finally {
  await server.close()
}
write('robots.txt', 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ' + origin + '/sitemap.xml\n')
write(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map((p) => '<url><loc>' + origin + p.path + '</loc></url>').join('\n') +
    '\n</urlset>\n',
)
for (const file of ['r', 'registry.json', 'clicky.tgz', 'social.png', 'screenshots'])
  copy('public/' + file, file)
for (const file of ['downloads.js', '_delivery.js', '_ledger.js']) copy('api/' + file)
for (const file of ['package.json', 'package-lock.json']) copy('api/' + file, file)
// Keep Vite preview static. In production these exact URLs are served by the download function.
const deliveries = [['archive', 'clicky.tgz'], ...catalog.map(({ slug }) => [slug, 'r/' + slug + '.json'])]
const payloads = Object.fromEntries(
  deliveries.map(([key, file]) => [key, readFileSync('public/' + file).toString('base64')]),
)
write('api/_files.js', 'export default ' + JSON.stringify(payloads) + '\n')
write(
  'api/delivery.js',
  `import files from './_files.js'
import { serve } from './_delivery.js'
export default (req, res) => serve(req, res, files)
`,
)
copy('LICENSE', 'license.txt')
write('notices.txt', notices())
write(
  'vercel.json',
  JSON.stringify(
    {
      rewrites: deliveries.map(([key, file]) => ({
        source: '/' + file,
        destination: '/api/delivery?item=' + key,
      })),
      headers: [
        {
          source: '/assets/(.*)',
          headers: [{ key: 'Cache-Control', value: 'public,max-age=31536000,immutable' }],
        },
        { source: '/r/(.*)', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] },
        {
          source: '/(.*)',
          headers: [
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
            {
              key: 'Content-Security-Policy',
              value:
                "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
            },
          ],
        },
      ],
    },
    null,
    2,
  ),
)
write(
  '.vercelignore',
  ['.env*', '.git*', 'node_modules/', ...deliveries.map(([, file]) => file), ''].join('\n'),
)
write('.gitignore', '.vercel\n.env*\n')
// Only replace generated paths. Keep the existing Vercel project association.
mkdirSync('website', { recursive: true })
for (const f of readdirSync(root)) {
  const dest = 'website/' + f
  if (existsSync(dest) && ['api', 'r', 'assets', 'components', 'controls', 'screenshots'].includes(f))
    rmSync(dest, { recursive: true })
  if (existsSync(dest)) rmSync(dest)
  renameSync(root + '/' + f, dest)
}
console.log('Prerendered ' + pages.length + ' Clicky pages')
