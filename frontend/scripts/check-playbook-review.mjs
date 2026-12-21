/** CI lock for hub playbook review fixes. Run from frontend/. */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const errors = []

function read(rel) {
  return readFileSync(join(root, rel), 'utf8')
}

function fail(msg) {
  errors.push(msg)
}

const peoplePages = [
  'public/playbooks/people/en/index.html',
  'public/playbooks/people/lt/index.html',
  'public/playbooks/people/en/hr-ai-prompts/job-description/index.html',
  'public/playbooks/people/en/hr-ai-prompts/interview-scorecard/index.html',
  'public/playbooks/people/en/hr-ai-prompts/master-hiring-prompt/index.html',
  'public/playbooks/people/lt/hr-ai-prompts/job-description/index.html',
  'public/playbooks/people/lt/hr-ai-prompts/interview-scorecard/index.html',
  'public/playbooks/people/lt/hr-ai-prompts/master-hiring-prompt/index.html',
]

for (const page of peoplePages) {
  const html = read(page)
  if (html.includes('index.md')) fail(`${page} still advertises a missing index.md`)
  if (html.includes('utm_source=help')) fail(`${page} still uses utm_source=help`)
  if (html.includes('"@type":"Organization"') || html.includes('"@type": "Organization"')) {
    fail(`${page} still redefines Organization JSON-LD`)
  }
  if (!html.includes('https://www.promptanatomy.app/#organization')) {
    fail(`${page} must point publisher at the hub Organization`)
  }
}

const peopleEn = read('public/playbooks/people/en/index.html')
const peopleLt = read('public/playbooks/people/lt/index.html')
if (!peopleEn.includes('playbooks/people/en/#webpage')) fail('people EN WebPage @id missing')
if (!peopleLt.includes('playbooks/people/lt/#webpage')) fail('people LT WebPage @id missing')
const execEn = read('public/playbooks/executives/en/index.html')
if (execEn.includes('playbooks/executives/#organization')) {
  fail('executives EN Person still points worksFor at a missing playbook Organization')
}
if (!execEn.includes('https://www.promptanatomy.app/#organization')) {
  fail('executives EN must point publisher at the hub Organization')
}
if (peopleLt.includes('manifest.webmanifest"') && !peopleLt.includes('manifest-lt.webmanifest')) {
  fail('people LT still uses the EN manifest')
}
if (!existsSync(join(root, 'public/playbooks/people/manifest-lt.webmanifest'))) {
  fail('people LT manifest missing')
}
if (!existsSync(join(root, 'public/playbooks/executives/assets/og/og-brief.png'))) {
  fail('executives og-brief.png missing')
}

const dailyLt = read('public/playbooks/daily/lt/index.html')
const dailyEn = read('public/playbooks/daily/index.html')
const toolsLt = read('public/playbooks/daily/tools-lt.html')
if (dailyLt.includes('Prompt Anatomy')) fail('daily LT still uses the EN brand name Prompt Anatomy')
if (toolsLt.includes('Prompt Anatomy')) fail('tools-lt still uses the EN brand name Prompt Anatomy')
if (!dailyLt.includes('og-promptanatomy-lt.png')) fail('daily LT og:image must use og-promptanatomy-lt.png')
if (!existsSync(join(root, 'public/playbooks/daily/assets/og-promptanatomy-lt.png'))) {
  fail('daily LT og-promptanatomy-lt.png missing')
}
if (!dailyEn.includes('3 Output') || !dailyEn.includes('4 Reasoning')) {
  fail('daily EN sushi alt must say 3 Output and 4 Reasoning')
}
if (dailyLt.includes('Pradėk 2 min. praktiką')) fail('daily LT hero CTA must use bendratis Pradėti')
if (dailyLt.includes('Atidaryk promptanatomy.app')) fail('daily LT promo CTA must use bendratis Atidaryti')
if (dailyLt.includes('Peržvelk programą ir kainą') || dailyLt.includes('peržvelk mokamą programą')) {
  fail('daily LT pricing CTA must use bendratis Peržvelgti')
}
if (dailyLt.includes('Atsisiųsk')) fail('daily LT download CTA/aria must use bendratis Atsisiųsti')
if (dailyLt.includes('>Žiūrėk<') || dailyLt.includes('„Žiūrėk“')) fail('daily LT quiz button must use bendratis Žiūrėti')
if (dailyLt.includes('Atidaryk schemą dar kartą')) fail('daily LT quiz retry link must use bendratis Atidaryti')
if (!dailyLt.includes('Pradėti 2 min. praktiką')) fail('daily LT hero CTA Pradėti missing')
if (!dailyLt.includes('Atidaryti promptanatomy.app')) fail('daily LT promo CTA Atidaryti missing')
if (!dailyLt.includes('Peržvelgti programą ir kainą')) fail('daily LT pricing CTA Peržvelgti missing')
if (!dailyLt.includes('Atsisiųsti santrauką (PDF)')) fail('daily LT PDF CTA Atsisiųsti missing')
if (!dailyLt.includes('>Žiūrėti<')) fail('daily LT quiz button Žiūrėti missing')
if (!dailyLt.includes('<h2>Pradėk per 2 minutes</h2>')) fail('daily LT heading must keep tu imperative Pradėk')
if (toolsLt.includes('Grįžk į pamoką')) fail('tools-lt back link must use bendratis Grįžti')
if (!toolsLt.includes('Grįžti į pamoką')) fail('tools-lt back link Grįžti missing')

const sotPeople = read('public/playbooks/people/config/sot.json')
const sotExec = read('public/playbooks/executives/config/sot.json')
for (const [name, text] of [
  ['people sot.json', sotPeople],
  ['executives sot.json', sotExec],
]) {
  if (/\$[0-9]/.test(text)) fail(`${name} still has dollar prices`)
  if (text.includes('Alameda')) fail(`${name} still has Alameda`)
  if (text.includes('Austin, TX')) fail(`${name} still has the Austin sample`)
  if (text.includes('Stripe') || text.includes('stripePaymentLinks')) {
    fail(`${name} still has Stripe checkout copy`)
  }
  if (text.includes('PDF guides') || text.includes('CEO PDF') || text.includes('paid PDF')) {
    fail(`${name} still has retired PDF storefront copy`)
  }
  if (text.includes('before you buy') || text.includes('Not ready to buy')) {
    fail(`${name} still has buy-funnel copy`)
  }
  if (text.includes('pdfStorefront') || text.includes('pdfGuides')) {
    fail(`${name} still has a PDF storefront block`)
  }
}

const sot = JSON.parse(sotPeople)
const enHtml = peopleEn
const ltHtml = peopleLt
const gen = read('public/playbooks/people/generator.js')
const ltBlock = gen.slice(gen.indexOf('var LT_HIRING_FIELDS'), gen.indexOf('function localizeHiringFields'))
const ltTokens = [...ltBlock.matchAll(/token: '([^']+)'/g)].map((m) => m[1])
for (const fields of Object.values(sot.marketing.hiringTool.fields)) {
  for (const field of fields) {
    if (field.token && !enHtml.includes(field.token)) {
      fail(`EN people HTML missing hiring token ${field.token}`)
    }
  }
}
for (const token of ltTokens) {
  if (!ltHtml.includes(token)) fail(`LT people HTML missing hiring token ${token}`)
}

const vercel = JSON.parse(readFileSync(join(root, '..', 'vercel.json'), 'utf8'))
const ltSlash = vercel.redirects.find((rule) => rule.source === '/playbooks/people/lt')
if (!ltSlash || ltSlash.destination !== '/playbooks/people/lt/' || ltSlash.permanent !== true) {
  fail('vercel.json must permanently redirect /playbooks/people/lt to /playbooks/people/lt/')
}

if (errors.length) {
  for (const error of errors) console.error(error)
  process.exit(1)
}
console.log('check-playbook-review: ok')
