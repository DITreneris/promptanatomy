/** Write the public PostHog config next to the static playbook pages. No key → empty config, script no-ops. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function loadEnvFile(path) {
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq < 1) continue
    const name = trimmed.slice(0, eq).trim()
    if (process.env[name]) continue
    let value = trimmed.slice(eq + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    process.env[name] = value
  }
}

loadEnvFile(join(root, '.env'))
loadEnvFile(join(root, '.env.local'))

const key = process.env.VITE_POSTHOG_KEY || ''
const host = process.env.VITE_POSTHOG_HOST || 'https://eu.i.posthog.com'
const body = `window.__PA_POSTHOG=${JSON.stringify({ key, host })};\n`

const distDir = join(root, 'dist', 'playbooks')
mkdirSync(distDir, { recursive: true })
writeFileSync(join(distDir, 'ph-config.js'), body, 'utf8')
console.log('write-playbook-posthog:', key ? 'key present' : 'key unset')
