import { mkdirSync, copyFileSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
mkdirSync('public', { recursive: true })
const { version } = JSON.parse(readFileSync('package.json'))
execFileSync('npm', ['pack', '--pack-destination', 'public'], { stdio: 'inherit' })
copyFileSync('public/mushe-clicky-' + version + '.tgz', 'public/clicky.tgz')
