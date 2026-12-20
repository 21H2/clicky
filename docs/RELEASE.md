# Clicky release runbook

The product origin is [clicky.umesh.lol](https://clicky.umesh.lol/). The source repository is [21H2/clicky](https://github.com/21H2/clicky).

## Check the candidate

From the Clicky directory with Node 24 and npm, run

```sh
npm ci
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

## Counter and hosting

1. Confirm ownership of the existing Vercel project linked under `website/.vercel` and its primary domain. Keep the existing CounterAPI workspace and counter for historical totals. In production settings configure `COUNTER_API_TOKEN` with only the necessary access. Rotate any previously exposed token in CounterAPI first. Avoid browser variables, CLI arguments and logs containing credentials. A local ignored `.env.local` is optional. Tests use mocked responses.
2. The deployable root is `website`. Use Vercel's Other preset with static files served as built, no second Vite build, and the Node function under `api/counter.js`. The build preserves local project linkage. Never deploy the offline HTML as the production root. Redirect any alternative product host to the canonical origin.
3. The client reads `GET /api/counter` and sends same-origin `POST` with `X-Clicky: 1`. The server reads [CounterAPI v2](https://docs.counterapi.dev/api/endpoints/v2/) and calls its increment route. Only `{count}` is public. The client queues writes, backs off on throttling, never replays a write with an uncertain outcome and ignores lower buffered responses. Feedback is optimistic. Queued interactions can be lost on close, sustained overload or a failed write. The counter counts demo interactions, not unique visitors. The instance guard is a burst limit. Use hosting-level rate rules for sustained traffic.
4. After deployment, check `curl -fsS https://clicky.umesh.lol/api/counter` for a single numeric count. In a normal browser, activate one control, inspect the POST status and compare a fresh private window after provider buffers settle. Do not issue synthetic writes to production. A 503 indicates missing configuration, a 429 should include Retry-After and a 502 warrants inspecting the server configuration and provider availability. Confirm that the API returns JSON, never function source, and that assets load without CSP errors.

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
