// Gate: every language has exactly the keys English has, per namespace, and
// every {{placeholder}} in English exists in the translation.
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('../src/i18n/locales/', import.meta.url).pathname
const langs = readdirSync(root)
const flat = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${prefix}${k}.`) : [[`${prefix}${k}`, String(v)]]))
const base = (key) => key.replace(/_(one|other|few|many|two|zero)$/, '')
let problems = 0
for (const ns of readdirSync(join(root, 'en')).map((f) => f.replace('.json', ''))) {
  const en = Object.fromEntries(flat(JSON.parse(readFileSync(join(root, 'en', `${ns}.json`), 'utf8'))))
  const enBases = new Set(Object.keys(en).map(base))
  for (const lng of langs.filter((l) => l !== 'en')) {
    const file = join(root, lng, `${ns}.json`)
    if (!existsSync(file)) { console.error(`✗ ${lng}/${ns}.json missing`); problems++; continue }
    const tr = Object.fromEntries(flat(JSON.parse(readFileSync(file, 'utf8'))))
    const trBases = new Set(Object.keys(tr).map(base))
    for (const k of enBases) if (!trBases.has(k)) { console.error(`✗ ${lng}/${ns}: missing ${k}`); problems++ }
    for (const k of trBases) if (!enBases.has(k)) { console.error(`✗ ${lng}/${ns}: extra ${k}`); problems++ }
    for (const [k, v] of Object.entries(en)) {
      const t = tr[k] ?? tr[`${base(k)}_other`]
      if (t == null) continue
      for (const ph of v.match(/{{\s*\w+\s*}}/g) ?? []) if (!t.includes(ph)) { console.error(`✗ ${lng}/${ns}: ${k} lacks ${ph}`); problems++ }
    }
  }
}
if (problems) { console.error(`\n${problems} i18n problem(s)`); process.exit(1) }
console.log(`✓ i18n: ${langs.length} languages consistent`)
