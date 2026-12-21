# Clicky release runbook

The product origin is [clicky.umesh.lol](https://clicky.umesh.lol/). The source repository is [21H2/clicky](https://github.com/21H2/clicky).

## Check the candidate

From the Clicky directory with Node 24 and npm, run

```sh
npm ci
npm ci --prefix api
npx playwright install chromium
npm run build
npm test
npm run test:registry
npm run test:examples
npm run check:package
npm run audit:release
npm audit --audit-level=high
npm publish ./public/clicky.tgz --dry-run --access public
```

Use `npm run preview` to inspect the production output. The site and examples use `public/clicky.tgz`, a byte-for-byte copy of the versioned candidate. Regenerate images with `npm run screenshots` after visual changes and rerun the build and tests. Do not edit generated files. The production site, standalone demo and JS library have separate output directories.

The release scan checks source, generated bundles, local archives and all reachable Git blobs and commit messages when a checkout exists. It is a pattern scan. No history is available from a plain directory. Review any original repository with full refs before release. Never publish `.env*` except the blank example, hosting settings, private keys, generated demo builds or test recordings. Revoke and replace previously exposed credentials even if the current bundle is clean.

## Downloads and hosting

1. Confirm the existing Vercel project linked under `website/.vercel` and its primary domain. Use the Other preset and serve the generated `website` directory without a second build.
2. The read-only `GET /api/downloads` returns the combined total and its three parts. [npm reports](https://github.com/npm/registry/blob/main/docs/download-counts.md) cover complete UTC days since December 20, 2026. The direct counts start at the earliest recoverable Vercel request history. The initial import found two archive responses and no component downloads, excluding a crawler and a registry index visit.
3. Production routes `/clicky.tgz` and each component JSON through the delivery function. The registry index stays static. Count one archive delivery or shadcn CLI component delivery per file and client in a 30-second window. The CLI can download a file more than once during one add operation. File requests cannot establish that installation finished. Known crawlers, prefetches, HEAD, ranges and browser views of JSON are excluded.
4. Keep the private Clicky Blob store linked to production only. The hosting integration provides server-side access. Preserve `download-totals.json` across releases. It holds counts, the coverage start, and salted receipt hashes pruned on the next write after expiry. No raw addresses are saved. The function checks the current ETag before writing and retries conflicts. A failed write can miss a download. File delivery continues independently.
5. Confirm `curl -fsS https://clicky.umesh.lol/api/downloads` returns `count = npm + website + shadcn`. The edge caches the total for one minute and the header refreshes every five minutes. Use HEAD or a prefetch for production checks to avoid changing totals. Verify CLI installs against the local preview.

## Publish 0.4.0

Before cutting a tag, confirm the changelog, ensure CI has passed and check for uncommitted changes. The first Git checkout began with the local source snapshot. No earlier history was available for the initial audit.

With separate approval for publishing and production deployment, verify scope permissions and authentication, then ship the tested archive. See [npm publish](https://docs.npmjs.com/cli/v11/commands/npm-publish/) and [Vercel deploy](https://vercel.com/docs/cli/deploy). The site deploy uses the existing project link. Stop if Vercel proposes a new project.

```sh
npm login
npm whoami
npm view @mushe/clicky version
npm publish ./public/mushe-clicky-0.4.0.tgz --access public
npx vercel deploy --cwd website --prod
npm view @mushe/clicky@0.4.0 version dist.integrity
curl -fsS https://clicky.umesh.lol/sitemap.xml
curl -fsS https://clicky.umesh.lol/r/registry.json
```

Complete npm's interactive verification. Confirm the prior npm version before the publish step. If 0.4.0 already exists, bump the version and rebuild. For rollback, restore the last working Vercel deployment, point the npm latest tag to the last good version if necessary and release a corrected patch. Preserve published versions.

## Search verification

- In [Google Search Console](https://search.google.com/search-console), add URL prefix `https://clicky.umesh.lol/`. Follow [Google's verification instructions](https://support.google.com/webmasters/answer/9008080). For the HTML tag method, place the provided meta element in `index.html` immediately after the viewport tag, outside the generated title and description block. Rebuild, deploy with approval and verify. Alternatively verify the parent domain `umesh.lol` by DNS TXT if you control it. Leave verification records in place.
- Open [Bing Webmaster Tools](https://www.bing.com/webmasters/) and [import the verified Google property or verify it manually](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b). A manual meta tag goes in the same location. These tags are public verification identifiers. Never put account credentials in the HTML.
- Submit [sitemap.xml](https://clicky.umesh.lol/sitemap.xml) to both consoles. Check [robots.txt](https://clicky.umesh.lol/robots.txt) and inspect the homepage, gallery and a guide. Confirm 200 responses, initial HTML content, canonical selection and crawl access. Check the [Schema Markup Validator](https://validator.schema.org/) and the social card URL. Search engines decide indexing and display.
- Measure [PageSpeed Insights](https://pagespeed.web.dev/) on mobile and desktop and track field data in Search Console after launch. Aim for [good Core Web Vitals](https://web.dev/articles/vitals) at the 75th percentile, LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1. Local layout tests cannot establish field performance.
