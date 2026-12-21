/* Playbook analytics. Config is written at build time to /playbooks/ph-config.js.
   Events only: playbook_view, playbook_copy, playbook_cta_team. No identify. */
(function () {
  var cfg = window.__PA_POSTHOG
  if (!cfg || !cfg.key) return
  if (/(^|\.)promptanatomy\.(cloud|info|space|help|ceo)$/i.test(location.hostname)) return

  var host = cfg.host || 'https://eu.i.posthog.com'
  var path = location.pathname || ''
  var role = 'hub'
  if (path.indexOf('/playbooks/daily') === 0) role = 'daily'
  else if (path.indexOf('/playbooks/library') === 0) role = 'library'
  else if (path.indexOf('/playbooks/people') === 0) role = 'people'
  else if (path.indexOf('/playbooks/executives') === 0) role = 'executives'
  else if (path.indexOf('/playbooks/marketing') === 0) role = 'marketing'
  var locale = /\/lt(?:\/|$)/.test(path) || document.documentElement.lang === 'lt' ? 'lt' : 'en'

  function props(extra) {
    var base = { role: role, locale: locale, path: path }
    if (extra) {
      Object.keys(extra).forEach(function (k) { base[k] = extra[k] })
    }
    return base
  }

  function capture(name, extra) {
    if (!window.posthog || typeof window.posthog.capture !== 'function') return
    window.posthog.capture(name, props(extra))
  }

  function isCopy(el) {
    if (!el) return false
    var track = (el.getAttribute('data-track') || '') + ' ' + (el.getAttribute('data-analytics') || '')
    if (/copy/i.test(track)) return true
    if (el.matches && el.matches('.copy-prompt-btn, .types-copy-btn, .library-prompt-copy, [data-copy-target], [data-prompt-id], [data-copy-text]')) return true
    var label = ((el.getAttribute('aria-label') || '') + ' ' + (el.textContent || '')).toLowerCase()
    return /copy|kopijuoti/.test(label) && (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button')
  }

  function isTeamCta(el) {
    if (!el) return false
    var href = el.getAttribute('href') || ''
    var track = el.getAttribute('data-track') || ''
    if (/paid_cta|team|pricing/.test(track)) return true
    if (href.indexOf('#pricing') !== -1) return true
    if (el.closest && el.closest('#team-cta') && el.matches('a,button')) return true
    return false
  }

  function boot() {
    if (!window.posthog) return
    window.posthog.init(cfg.key, {
      api_host: host,
      capture_pageview: false,
      capture_pageleave: false,
      persistence: 'localStorage+cookie',
      person_profiles: 'identified_only',
      autocapture: false,
    })
    capture('playbook_view')
    document.addEventListener('click', function (event) {
      var el = event.target && event.target.closest && event.target.closest('a,button,[role="button"],.code-block')
      if (!el) return
      if (isCopy(el)) capture('playbook_copy', { track: el.getAttribute('data-track') || el.id || '' })
      else if (isTeamCta(el)) capture('playbook_cta_team', { href: el.getAttribute('href') || '' })
    }, true)
  }

  var s = document.createElement('script')
  s.src = 'https://eu-assets.i.posthog.com/static/array.js'
  s.async = true
  s.onload = boot
  document.head.appendChild(s)
})()
