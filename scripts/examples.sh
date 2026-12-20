#!/bin/sh
set -eu
export NEXT_TELEMETRY_DISABLED=1
for example in react vite next; do
 (
   cd "examples/$example"
   # npm can reuse a stale local archive when a development version is rebuilt.
   rm -rf node_modules/@mushe/clicky
   npm install --no-fund --no-audit --package-lock=false
   cmp node_modules/@mushe/clicky/dist/index.js ../../dist/index.js
   cmp node_modules/@mushe/clicky/dist/styles.css ../../dist/styles.css
   npm run build
 )
done
