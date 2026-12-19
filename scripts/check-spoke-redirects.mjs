#!/usr/bin/env node
/**
 * Live check of the PA2 spoke 301s (spoke domains → hub /playbooks).
 * Network-bound, so it is run by hand (`npm run check:spokes`), not in PR CI.
 */

const HUB = 'https://www.promptanatomy.app'

/** Resolve a Location header against the request URL so relative hub redirects (`/privacy`) match absolute expectations. */
function resolveLocation(requestUrl, location) {
  if (location == null || location === '') return location
  return new URL(location, requestUrl).href
}

function sameLocation(requestUrl, got, expected) {
  if (expected === null) return true
  if (!got) return false
  return resolveLocation(requestUrl, got) === resolveLocation(requestUrl, expected)
}

/** [url, expected status, expected Location (absolute or path) or null] */
const CASES = [
  // .info → library
  ['https://www.promptanatomy.info/', 301, `${HUB}/playbooks/library/en/`],
  ['https://www.promptanatomy.info/en/', 301, `${HUB}/playbooks/library/en/`],
  ['https://www.promptanatomy.info/lt', 301, `${HUB}/playbooks/library/lt/`],
  ['https://www.promptanatomy.info/lt/', 301, `${HUB}/playbooks/library/lt/`],
  ['https://www.promptanatomy.info/de/', 301, `${HUB}/playbooks/library/en/`],
  ['https://www.promptanatomy.info/en/privacy.html', 301, `${HUB}/privacy`],
  ['https://www.promptanatomy.info/lt/privatumas.html', 301, `${HUB}/privacy`],
  ['https://www.promptanatomy.info/google7305663b2567346e.html', 200, null],
  ['https://promptanatomy.info/', 308, 'https://www.promptanatomy.info/'],

  // .cloud → daily (apex is canonical; www → apex)
  ['https://promptanatomy.cloud/', 301, `${HUB}/playbooks/daily/`],
  ['https://promptanatomy.cloud/lt/', 301, `${HUB}/playbooks/daily/lt/`],
  ['https://promptanatomy.cloud/tools.html', 301, `${HUB}/playbooks/daily/tools.html`],
  ['https://promptanatomy.cloud/tools-lt.html', 301, `${HUB}/playbooks/daily/tools-lt.html`],
  ['https://promptanatomy.cloud/lt/tools-lt.html', 301, `${HUB}/playbooks/daily/tools-lt.html`],
  ['https://promptanatomy.cloud/assets/www.promptanatomy.app.pdf', 301, `${HUB}/playbooks/daily/assets/www.promptanatomy.app.pdf`],
  ['https://promptanatomy.cloud/assets/www.promptanatomy.app-en.pdf', 301, `${HUB}/playbooks/daily/assets/www.promptanatomy.app-en.pdf`],
  ['https://promptanatomy.cloud/google7305663b2567346e.html', 200, null],
  ['https://www.promptanatomy.cloud/', 308, 'https://promptanatomy.cloud/'],

  // .help → people
  ['https://www.promptanatomy.help/', 301, `${HUB}/playbooks/people/en/`],
  ['https://www.promptanatomy.help/en/hr-ai-prompts/job-description/', 301, `${HUB}/playbooks/people/en/hr-ai-prompts/job-description/`],
  ['https://www.promptanatomy.help/en/hr-ai-prompts/interview-scorecard/', 301, `${HUB}/playbooks/people/en/hr-ai-prompts/interview-scorecard/`],
  ['https://www.promptanatomy.help/en/hr-ai-prompts/master-hiring-prompt', 301, `${HUB}/playbooks/people/en/hr-ai-prompts/master-hiring-prompt/`],
  ['https://www.promptanatomy.help/terms.html', 301, `${HUB}/terms`],
  ['https://www.promptanatomy.help/en/privacy.html', 301, `${HUB}/privacy`],
  ['https://www.promptanatomy.help/api/stripe-webhook', 301, `${HUB}/playbooks/people/en/`],
  ['https://www.promptanatomy.help/success.html', 301, `${HUB}/playbooks/people/en/`],
  ['https://www.promptanatomy.help/7a4b9e2c8f1d4a3b9c6e5d2a1f8b7c4d.txt', 200, null],
  ['https://promptanatomy.help/', 308, 'https://www.promptanatomy.help/'],

  // .ceo → executives
  ['https://www.promptanatomy.ceo/', 301, `${HUB}/playbooks/executives/en/`],
  ['https://www.promptanatomy.ceo/en/', 301, `${HUB}/playbooks/executives/en/`],
  ['https://www.promptanatomy.ceo/lt/', 301, `${HUB}/playbooks/executives/lt/`],
  ['https://www.promptanatomy.ceo/privacy.html', 301, `${HUB}/privacy`],
  ['https://www.promptanatomy.ceo/privatumas.html', 301, `${HUB}/privacy`],
  ['https://www.promptanatomy.ceo/terms/', 301, `${HUB}/terms`],
  ['https://www.promptanatomy.ceo/api/stripe-webhook', 301, `${HUB}/playbooks/executives/en/`],
  ['https://promptanatomy.ceo/', 308, 'https://www.promptanatomy.ceo/'],

  // .space → marketing
  ['https://www.promptanatomy.space/', 301, `${HUB}/playbooks/marketing/en/`],
  ['https://www.promptanatomy.space/en/', 301, `${HUB}/playbooks/marketing/en/`],
  ['https://www.promptanatomy.space/lt/', 301, `${HUB}/playbooks/marketing/lt/`],
  ['https://www.promptanatomy.space/en/privacy/', 301, `${HUB}/privacy`],
  ['https://www.promptanatomy.space/lt/privatumas.html', 301, `${HUB}/privacy`],
  ['https://www.promptanatomy.space/privatumas.html', 301, `${HUB}/privacy`],
  ['https://www.promptanatomy.space/terms/', 301, `${HUB}/terms`],
  ['https://www.promptanatomy.space/api/stripe-webhook', 301, `${HUB}/playbooks/marketing/en/`],
  ['https://www.promptanatomy.space/success.html', 301, `${HUB}/playbooks/marketing/en/`],
  ['https://www.promptanatomy.space/a9f3c2e1b8d7a6f5e4c3b2a1f0e9d8c7.txt', 200, null],
  ['https://promptanatomy.space/', 308, 'https://www.promptanatomy.space/'],

  // hub LT legal aliases (Vercel permanent redirects are 308; Location is often relative)
  [`${HUB}/lt/privacy`, 308, '/privacy'],
  [`${HUB}/lt/privacy/`, 308, '/privacy'],
  [`${HUB}/lt/terms`, 308, '/terms'],
  [`${HUB}/lt/terms/`, 308, '/terms'],
  ['https://promptanatomy.app/lt/privacy', 307, `${HUB}/lt/privacy`],
  ['https://promptanatomy.app/lt/terms', 307, `${HUB}/lt/terms`],
]

async function probe(url) {
  const res = await fetch(url, { redirect: 'manual' })
  await res.body?.cancel()
  return { status: res.status, location: res.headers.get('location') }
}

const failures = []
const destinations = new Set()
const redirectHops = new Set(CASES.filter(([, status]) => status !== 200).map(([url]) => url))

for (const [url, status, location] of CASES) {
  try {
    const got = await probe(url)
    const ok = got.status === status && sameLocation(url, got.location, location)
    if (!ok) failures.push(`${url}\n  expected ${status} ${location ?? ''}\n  got      ${got.status} ${got.location ?? ''}`)
    if (location) {
      const dest = resolveLocation(url, location)
      if (dest.startsWith(HUB) && !redirectHops.has(dest)) destinations.add(dest)
    }
  } catch (err) {
    failures.push(`${url}\n  request failed: ${err.message}`)
  }
}

for (const url of destinations) {
  try {
    const got = await probe(url)
    if (got.status !== 200) failures.push(`${url}\n  hub destination returned ${got.status} ${got.location ?? ''}`)
  } catch (err) {
    failures.push(`${url}\n  request failed: ${err.message}`)
  }
}

const total = CASES.length + destinations.size
if (failures.length) {
  console.error(`check-spoke-redirects: ${failures.length} of ${total} checks failed\n`)
  console.error(failures.join('\n\n'))
  process.exit(1)
}
console.log(`check-spoke-redirects: ${total} checks ok (${CASES.length} spoke URLs, ${destinations.size} hub destinations)`)
