import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const source = readFileSync('simbolo.svg', 'utf8')
const art = source.match(/^ *<g id="simbolo"[\s\S]*<\/g>/m)?.[0]
if (!art) throw new Error('Falta o grupo "simbolo" em simbolo.svg')

function svg(name, title, transform, content, background = '') {
  const body = content.split('\n').map(line => '  ' + line).join('\n')
  writeFileSync(name + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <title>Tralalá · ${title}</title>
${background}  <g transform="${transform}">
${body}
  </g>
</svg>
`)
}

function png(input, output, size) {
  execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size),
    '-o', output + '.png', input + '.svg'])
}

svg('icone', 'Voz', 'translate(116 101) scale(.82)', art,
  '  <rect width="1024" height="1024" fill="#FFFFFF"/>\n')

// As duas camadas usam a mesma posição e cabem no círculo de 66 dp em 108 dp.
const android = 'translate(241 242) scale(.55)'
svg('android-foreground', 'Android', android, art)
svg('android-mono', 'Android monocromático', android, art.replaceAll(/fill="#[\da-f]{6}"/gi, 'fill="#000000"'))

for (const size of [16, 32, 48, 96, 180, 192, 512, 1024]) {
  png(size <= 32 ? 'mini' : 'icone', 'tralala-' + size, size)
}
for (const layer of ['android-foreground', 'android-mono']) png(layer, layer, 1024)
