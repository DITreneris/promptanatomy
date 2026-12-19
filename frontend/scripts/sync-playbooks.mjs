/**
 * Copies a spoke's built static output into frontend/public/playbooks/<role>/ (as-is migration,
 * Promptanatomy 2.0). Run locally after building the spoke; spoke repos are not available on Vercel,
 * so the copied files are committed. Paths mirror the spoke (spoke /en/ -> /playbooks/<role>/en/),
 * so domain 301s can be path-to-path.
 *
 *   node scripts/sync-playbooks.mjs --force marketing executives
 *   node scripts/sync-playbooks.mjs --force all
 *   PLAYBOOKS_SRC_PEOPLE=D:/personalas node scripts/sync-playbooks.mjs --force people
 *
 * Transforms (text files only): spoke origins -> hub /playbooks/<role>/, root-absolute spoke paths
 * -> /playbooks/<role>/..., Stripe Payment Links -> hub pricing, spoke legal -> hub /privacy /terms,
 * unshipped locales removed from hreflang and language menus, retired gold hexes -> hub accent.
 * Commerce pages are never copied.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, extname, join, posix, relative, resolve, sep } from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const HUB_ORIGIN = 'https://www.promptanatomy.app'
const __dirname = dirname(fileURLToPath(import.meta.url))
const PLAYBOOKS_DIR = resolve(__dirname, '../public/playbooks')
const TEXT_EXT = new Set(['.html', '.js', '.json', '.css', '.webmanifest'])

/** Hub paths a migrated page may link to without the target being inside the playbook. */
const HUB_PATHS = new Set(['/', '/lt', '/en', '/privacy', '/terms', '/llms.txt', '/favicon.svg'])

const SPOKES = {
  marketing: {
    spoke: 'promptanatomy.space',
    srcDir: 'C:/03_uzduotys/public',
    origins: ['https://www.promptanatomy.space', 'https://promptanatomy.space'],
    include: [
      'en/index.html',
      'lt/index.html',
      'styles',
      'js',
      'assets/hero/brief-sample-satori.png',
      'assets/hero/brief-sample-satori.webp',
      'assets/pdf-covers/cmo-starter-cover.png',
      'assets/pdf-covers/cmo-pro-cover.png',
      'assets/pdf-covers/cmo-bundle-cover.png',
      'favicon.svg',
      'favicon-16x16.png',
      'favicon-32x32.png',
      'apple-touch-icon.png',
      'site.webmanifest',
      'og-v2.jpg',
      'og.png',
    ],
    replace: [
      ["'/en/privacy/'", "'/privacy'"],
      ["'../privatumas.html'", "'/privacy'"],
      ["'privatumas.html'", "'/privacy'"],
      ['href="/en/privacy/"', 'href="/privacy"'],
      ['href="../privatumas.html"', 'href="/privacy"'],
      ['href="/terms/#paid-pdf-license"', 'href="/terms"'],
    ],
  },

  executives: {
    spoke: 'promptanatomy.ceo',
    srcDir: 'C:/05_DI_operacine_sistema_TOP_vadvams_CEO_COO',
    origins: ['https://www.promptanatomy.ceo', 'https://promptanatomy.ceo'],
    include: [
      'en/index.html',
      'lt/index.html',
      'commerce.js',
      'copy.js',
      'generator.js',
      'style.css',
      'styles',
      'favicon.svg',
      'vendor/lucide.min.js',
      'assets/pdf-covers',
      'assets/og/og-cover.png',
      'config/sot.json',
    ],
    replace: [
      ['href="/privacy/"', 'href="/privacy"'],
      ['href="/terms/"', 'href="/terms"'],
      ['href="/terms/#paid-pdf-license"', 'href="/terms"'],
    ],
    absPaths: ['/commerce.js', '/copy.js', '/generator.js', '/style.css', '/favicon.svg', '/vendor/', '/assets/', '/config/'],
  },

  people: {
    spoke: 'promptanatomy.help',
    srcDir: join(tmpdir(), 'pa-spokes/personalas'),
    origins: ['https://www.promptanatomy.help', 'https://promptanatomy.help'],
    include: [
      'en/index.html',
      'en/hr-ai-prompts/job-description/index.html',
      'en/hr-ai-prompts/interview-scorecard/index.html',
      'en/hr-ai-prompts/master-hiring-prompt/index.html',
      'assets',
      'generator.js',
      'config/sot.json',
      'manifest.webmanifest',
      'favicon.svg',
      'favicon.ico',
      'apple-touch-icon.png',
      'images/og-default-v4.png',
    ],
    exclude: ['assets/success.js'],
    replace: [
      ['/en/privacy.html', '/privacy'],
      ['href="privacy.html"', 'href="/privacy"'],
      ['/terms.html', '/terms'],
    ],
    absPaths: ['/assets/', '/en/', '/generator.js', '/config/', '/manifest.webmanifest', '/favicon.', '/apple-touch-icon.png', '/images/'],
  },

  daily: {
    spoke: 'promptanatomy.cloud',
    srcDir: 'C:/64_APK/site',
    origins: ['https://www.promptanatomy.cloud', 'https://promptanatomy.cloud'],
    include: ['index.html', 'lt/index.html', 'tools.html', 'tools-lt.html', 'favicon.svg', 'assets'],
    replace: [['<meta name="app-base-path" content="">', '<meta name="app-base-path" content="/playbooks/daily">']],
  },

  library: {
    spoke: 'promptanatomy.info',
    srcDir: 'C:/biblioteka-restore',
    origins: ['https://www.promptanatomy.info', 'https://promptanatomy.info'],
    include: [
      'en/index.html',
      'lt/index.html',
      'css/library.css',
      'css/tokens.css',
      'js/hreflang.js',
      'js/lang-switcher.js',
      'js/library.js',
      'js/library.lt.js',
      'js/locale-nudge.js',
      'js/prompt-collapse.js',
      'assets/img/icons',
      'assets/img/ecosystem',
      'assets/img/og/og-image.png',
      'assets/js/lucide.min.js',
      'site.webmanifest',
    ],
    replace: [
      ["var SHIPPED = ['lt', 'en', 'et', 'lv', 'de', 'ja', 'zh'];", "var SHIPPED = ['lt', 'en'];"],
      ['href="privacy.html"', 'href="/privacy"'],
      ['href="privatumas.html"', 'href="/privacy"'],
    ],
    absPaths: ['/assets/', '/site.webmanifest'],
    dropLocales: ['et', 'lv', 'de', 'ja', 'zh'],
  },
}

function isLtFile(relPath) {
  return relPath.startsWith('lt/') || relPath.includes('/lt/') || /-lt\.html$/.test(relPath)
}

function dropLocaleMarkup(text, locales) {
  const alt = locales.map((l) => (l === 'zh' ? 'zh(?:-Hans)?' : l)).join('|')
  return text
    .replace(new RegExp(`[ \\t]*<link rel="alternate" hreflang="(?:${alt})"[^>]*>\\r?\\n?`, 'g'), '')
    .replace(new RegExp(`[ \\t]*<li><a href="\\.\\./(?:${locales.join('|')})/"[^>]*>[^<]*</a></li>\\r?\\n?`, 'g'), '')
}

function transformText(text, relPath, role, cfg) {
  const prefix = `/playbooks/${role}`
  let out = text
  for (const origin of cfg.origins) {
    out = out.split(`${origin}/`).join(`${HUB_ORIGIN}${prefix}/`)
  }
  const pricing = extname(relPath) === '.html' && isLtFile(relPath) ? '/lt#pricing' : '/#pricing'
  out = out.replace(/https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+/g, pricing)
  out = out.replace(/#(?:fbd304|f3cc30)\b/gi, '#cfa73a')
  for (const [from, to] of cfg.replace || []) {
    out = out.split(from).join(to)
  }
  for (const p of cfg.absPaths || []) {
    for (const lead of ['"', "'", ', ', '(']) {
      out = out.split(`${lead}${p}`).join(`${lead}${prefix}${p}`)
    }
  }
  if (cfg.dropLocales && extname(relPath) === '.html') out = dropLocaleMarkup(out, cfg.dropLocales)
  return out
}

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((ent) => {
    const full = join(dir, ent.name)
    return ent.isDirectory() ? listFiles(full) : [full]
  })
}

/** Internal href/src targets in a migrated page that resolve to nothing (neither playbook file nor hub path). */
function brokenLinks(html, relPath, role, destDir) {
  const prefix = `/playbooks/${role}/`
  const pageDir = posix.dirname(`/${relPath}`)
  const broken = []
  const urls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1])
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) {
    urls.push(...m[1].split(',').map((c) => c.trim().split(/\s+/)[0]))
  }
  if (relPath.endsWith('.css')) {
    urls.length = 0
    for (const m of html.matchAll(/url\(\s*['"]?([^'")]+)/g)) {
      if (!m[1].startsWith('%23')) urls.push(m[1])
    }
  }
  for (const raw of urls) {
    let url = raw.replace(/&amp;/g, '&')
    if (/^(?:[a-z]+:|#|\/\/|\/_vercel\/)/i.test(url) || url.includes("'")) continue
    url = url.split('#')[0].split('?')[0]
    if (!url) continue
    let abs
    if (url.startsWith('/')) {
      if (HUB_PATHS.has(url)) continue
      if (!url.startsWith(prefix)) {
        broken.push(url)
        continue
      }
      abs = url.slice(prefix.length - 1)
    } else {
      abs = posix.normalize(posix.join(pageDir, url))
    }
    const target = join(destDir, abs)
    const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')))
    if (!ok) broken.push(url)
  }
  return [...new Set(broken)]
}

function spokeCommit(srcDir) {
  try {
    return execFileSync('git', ['-C', srcDir, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    return 'unknown'
  }
}

function syncRole(role) {
  const cfg = SPOKES[role]
  if (!cfg) throw new Error(`Unknown role "${role}". Known: ${Object.keys(SPOKES).join(', ')}`)
  const srcDir = process.env[`PLAYBOOKS_SRC_${role.toUpperCase()}`] || cfg.srcDir
  if (!existsSync(join(srcDir, cfg.include[0]))) {
    throw new Error(`${srcDir}/${cfg.include[0]} missing — build or clone the ${cfg.spoke} spoke first`)
  }

  const destDir = join(PLAYBOOKS_DIR, role)
  rmSync(destDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  mkdirSync(destDir, { recursive: true })

  const excluded = (cfg.exclude || []).map((p) => join(srcDir, p))
  for (const rel of cfg.include) {
    const from = join(srcDir, rel)
    if (!existsSync(from)) throw new Error(`${cfg.spoke}: missing ${rel}`)
    const to = join(destDir, rel)
    mkdirSync(dirname(to), { recursive: true })
    cpSync(from, to, {
      recursive: true,
      filter: (src) => !excluded.some((ex) => src === ex || src.startsWith(ex + sep)),
    })
  }

  const files = listFiles(destDir)
  let pages = 0
  for (const file of files) {
    if (!TEXT_EXT.has(extname(file))) continue
    const rel = relative(destDir, file).split(sep).join('/')
    const next = transformText(readFileSync(file, 'utf8'), rel, role, cfg)
    if (next.includes('buy.stripe.com')) throw new Error(`${rel}: Stripe link survived transform`)
    for (const origin of cfg.origins) {
      if (next.includes(`${origin}/`)) throw new Error(`${rel}: ${origin} survived transform`)
    }
    writeFileSync(file, next, 'utf8')
    if (extname(file) === '.html' || extname(file) === '.css') {
      if (extname(file) === '.html') pages += 1
      const broken = brokenLinks(next, rel, role, destDir)
      if (broken.length) console.warn(`  ${role}/${rel}: unresolved links: ${broken.join(', ')}`)
    }
  }

  const bytes = files.reduce((sum, f) => sum + statSync(f).size, 0)
  console.log(
    `sync-playbooks: ${cfg.spoke}@${spokeCommit(srcDir)} -> public/playbooks/${role}/ ` +
      `(${pages} pages, ${files.length} files, ${(bytes / 1024 / 1024).toFixed(1)} MB)`,
  )
}

const args = process.argv.slice(2)
const force = args.includes('--force')
const roles = (args.includes('all') ? Object.keys(SPOKES) : args).filter((a) => a !== '--force')
if (roles.length === 0) {
  console.error(`usage: node scripts/sync-playbooks.mjs --force <role...|all>  (roles: ${Object.keys(SPOKES).join(', ')})`)
  process.exit(1)
}
if (!force) {
  console.error(
    'sync-playbooks: the hub copy is the source of truth since R1 and a sync overwrites its edits. ' +
      'Pass --force only to import into a scratch checkout (see docs/pa2-playbooks-content-plan.md).',
  )
  process.exit(1)
}
roles.forEach(syncRole)
