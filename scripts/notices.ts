import { readFileSync } from 'node:fs'
const licenses = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  'tailwindcss',
  '@fontsource-variable/geist',
  '@fontsource-variable/geist-mono',
]
export function notices() {
  return [
    readFileSync('LICENSE', 'utf8'),
    '@primer/octicons (GitHub mark)\n' + readFileSync('site/OCTICONS-LICENSE.txt', 'utf8'),
    ...licenses.map((pkg) => pkg + '\n' + readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8')),
  ].join('\n\n')
}
