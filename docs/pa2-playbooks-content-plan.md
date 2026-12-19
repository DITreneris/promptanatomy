# Promptanatomy 2.0 — /playbooks turinio planas

**Būsena:** 2026-12-19. **Susiję:** [ecosystem-canon.md](ecosystem-canon.md), [SEO-KISS-Marry-Kill.md](SEO-KISS-Marry-Kill.md), [frontend/scripts/sync-playbooks.mjs](../frontend/scripts/sync-playbooks.mjs).

---

## 1. Sprendimai

| Sprendimas | Kas | Data |
|------------|-----|------|
| Spoke turinys keliamas į `/playbooks/<role>/` kaip yra, poliruojama vėliau | Tomas | 2026-12-19 |
| LT ir EN; DE, ET, JA, LV, ZH — ciklas 4 (ateityje), ne pamiršta | Tomas | 2026-12-19 |
| **Hub kopija = SOT.** Spoke repo užšaldyti; `sync-playbooks.mjs` tik pirminiam importui ir ciklo 4 importui. Pakartotinis `sync` **perrašo redakciją** | plano patvirtinimas | 2026-12-19 |
| Keliai atkartoja spoke'ą, kad 301 būtų kelias į kelią | — | 2026-12-19 |

## 2. Žemėlapis

| Rolė | Spoke | Hub kelias | Kalbos | 301 banga |
|------|-------|-----------|--------|-----------|
| daily | `.cloud` | `/playbooks/daily/`, `/playbooks/daily/lt/`, `tools.html`, `tools-lt.html` | EN, LT | 5 |
| library | `.info` | `/playbooks/library/{en,lt}/` | EN, LT (+5 ciklas 4) | 5 |
| people | `.help` | `/playbooks/people/en/` + 3 `hr-ai-prompts/*` | EN (LT — R2b) | 3, po Stripe |
| executives | `.ceo` | `/playbooks/executives/{en,lt}/` | EN, LT | 3, po Stripe |
| marketing | `.space` | `/playbooks/marketing/{en,lt}/` | EN, LT | 3, po Stripe |

## 3. Iteracijos

```mermaid
flowchart LR
  C0["Ciklas 0: commit + preview"] --> R1["R1: struktura ir komercija"]
  R1 --> Gate{"Stripe isjungtas?"}
  Gate --> S301["301 bangos 3 ir 5"]
  R1 --> R2["R2: redakcija LT EN"]
  R2 --> R3["R3: QA SEO analytics"]
  R3 --> L4["Ciklas 4: DE ET JA LV ZH"]
```

Kiekvienam playbook'ui 3 iteracijos (R1, R2, R3); `people` — 4 (+R2b LT vertimas). Iš viso **16 peržiūros vienetų**, **7 Tomo peržiūros taškai** (po R1 · po kiekvieno R2 · po R3).

### Ciklas 0 — užfiksuoti
- [x] Hub commit: 1 banga (.lol unlink) ir `/playbooks` import — atskiri commit'ai, šaka `feat/pa2-playbooks`.
- [x] Inzinerija commit (M6 `spinoff_play` nuimtas) → tag → hub submodulio pin bump (`2896dcb` / v1.6.8).
- [x] Push šakos → Vercel preview; patikra: `/playbooks/*` 200, redirect'ai, `/` SPA nepaveiktas.
- [x] Pataisa: importas praleido `executives/styles/` ir `library/css/tokens.css` (CSS `@import`); sync dabar tikrina ir CSS `url()`.

### R1 — struktūra ir komercija (visi kartu)
Bendri vartai: 0 pirkimo teksto ($, PDF kortelės, Stripe checkout, refund, license), 0 nuorodų į spoke domenus, viena CTA į hub kainodarą.

- [x] **marketing:** pašalinti `#pricing` PDF korteles (Starter/Pro/Complete), „Also in the Pro kit“ / „Dar 6 workflow Pro rinkinyje“, FAQ apie refund/team license/Stripe; hero „See pricing“ → hub CTA.
- [x] **executives:** pašalinti „CEO PDF playbooks“ sekciją, PDF preview dialogą, „Questions before you buy“, trust row; `commerce.js` lieka tik copy krovimui arba išimamas.
- [x] **people:** pašalinti PDF guide korteles, sample PDF pirkimo kontekstą (sample gali likti kaip nemokamas), buyer FAQ.
- [x] **daily, library:** commerce nėra; tik nuorodos.
- [x] Visi: kryžminės nuorodos `promptanatomy.{cloud,info,space,help,ceo}` → `/playbooks/<role>/`; `.pro` ir `.blog` lieka.
- [x] Visi: navigacijoje nuoroda atgal į `/playbooks/` (LT → `/playbooks/lt/`).
- [x] JSON-LD: `Product`/`Offer` mazgai ir pirkimo FAQ klausimai išimti; vietoj PDF parduotuvės — `#team-cta` blokas („See plans“ → `/#pricing`, LT → `/lt#pricing`); bendras `pb-shared.css`.
- Liko R2/R3: executives LT puslapyje `commerce.js` rašo EN copy iš `sot.json`; og:image (.ceo) vis dar rodo PDF viršelius; ekosistemos diagrama (library) rodo spoke domenus; Alameda adresai.
- [x] Tomo peržiūra #1 (2026-12-19: OK; FAQ JSON-LD pataisa #126, hub DUK 5 + teisinis tekstas #127).
- [x] **Stripe (2026-12-19, CLI live):** all-time patikra .space/.ceo/.help (4 apmokėjimai, ~$40, paskutinis 2026-09-05) → 8 Payment Links išjungti, 8 produktai/kainos archyvuoti, 3 spoke webhook'ai `disabled`, 1 open session expired. Hub (€39/99/149/199, `.app` webhook) ir `.online` nepaliesti.
- [x] 301 banga 5 (.cloud, .info) ir banga 3 (.space, .help, .ceo) — spoke Vercel projektuose, pilnas redirect įskaitant `/api/*` (Stripe istorijoje tik testiniai pirkimai). LT privatumas → hub `/privacy` (spoke 301; hub `/lt/privacy` ir `/lt/terms` 308 į `/privacy` ir `/terms`); apex → www 308; spoke `api/` ir GitHub Pages deploy workflow pašalinti, slaptieji env ištrinti. Patikra: `npm run check:spokes`.
- [x] Hub kanono PR `pa2/canon-playbooks` (2026-12-19): ekosistemos kortelės, Hero/Navbar/Footer „Cloud“, `geo-manifest.js` ir `llms*.txt` → `/playbooks`; CI draudžia spoke domenus `llms*.txt`; `sync-playbooks.mjs` reikalauja `--force`; inzinerija v1.6.9 (`e987281`).

### R2 — redakcija (po vieną, pagal srautą)
Bendri kriterijai kiekvienam:
- ICP: JAV → ES/LT B2B (valiuta €, be Alameda, be EEO/US teisės, LT pavyzdžiai LT puslapyje).
- 6 blokų kanonas: Quick mode 5 dalys aiškiai susietos su 6 blokais (Meta · Input · Output · Reasoning · Quality · Advanced).
- LT/EN paritetas: tie patys skyriai ir promptų skaičius.
- Tonas pagal [language-guidelines-en-lt.md](language-guidelines-en-lt.md).

- [ ] **daily** (`.cloud`, 912 PV / 90 d.) → Tomo peržiūra #2.
  - [x] Redakcija (2026-12-19): schemos 5 žingsniai pažymėti META/INPUT/OUTPUT/REASONING/QUALITY + ADVANCED pastaba; „Prompt Anatomy“ / „Promptų Anatomija“; CTA tame pačiame skirtuke į `/` ir `/#pricing` (LT `/lt`), be `utm_source=cloud`; „Executives playbook“ / „Vadovų playbook’as“ → `/playbooks/executives/`; Alameda pašalinta (taip pat `tools*.html`); JSON-LD be atskiro Organization/WebSite — `publisher`/`isPartOf` → hub `#organization`/`#website`; LT og/twitter tekstai LT.
  - Liko: santraukos PDF (`assets/*.pdf`) nuorodos į `promptanatomy.cloud` (veikia per 301) → perkurti PDF.
- [ ] **library** (`.info`, 377 PV) → #3.
- [ ] **people** (`.help`) — EN redakcija → #4; **R2b:** LT vertimas `/playbooks/people/lt/` + 3 HR puslapiai, LT indekso kortelė → LT.
- [ ] **executives** (`.ceo`) — LT iš legacy noindex į pilną LT → #5.
- [ ] **marketing** (`.space`) — LT promptų kūnai 4, 6–10 (dabar LT tik 1, 2, 3, 5) → #6.

### R3 — QA, SEO, matavimas (visi kartu)
- [ ] canonical / hreflang / JSON-LD → hub; `noindex` nuimti nuo executives LT.
- [ ] Sitemap: įtraukti `/playbooks` URL; CI `loc` = 4 tikrinimas pakeičiamas sąmoningai; SEO KMK doc atnaujinamas.
- [ ] `llms.txt` / `llms-full.txt`: `/playbooks` skiltis (`geo-manifest.js`). Spoke nuorodos jau perjungtos į `/playbooks` (kanono PR); lieka atskira skiltis su visais playbook puslapiais.
- [ ] PostHog: `playbook_view`, `playbook_copy`, `playbook_cta_team` (projektas 155249).
- [ ] a11y smoke, Lighthouse; paveikslėliai: marketing hero 1.9 MB, daily memes ~1.3 MB → webp/resize.
- [ ] GSC: 404 / redirect stebėsena 2 sav. po 301.
- [ ] Tomo peržiūra #7.

### Ciklas 4 — DE, ET, JA, LV, ZH (ateityje)
- Apimtis: `library` (spoke jau turi šias versijas). Kiti playbook'ai — tik jei rodikliai pateisins.
- Importas: `sync-playbooks.mjs library` be `dropLocales` **į atskirą katalogą arba tik naujoms kalboms** (nes hub kopija = SOT — pilnas sync perrašytų EN/LT redakciją).
- Tada R1–R3 naujoms kalboms, hreflang grąžinti, kalbų meniu, `locale-nudge` `SHIPPED`.
- Iki tol: `.info` `/de/ /et/ /ja/ /lv/ /zh/` → 301 į `/playbooks/library/en/` (5 bangos dalis).

## 4. Laikas

~10–11 darbo dienų iki ciklo 4 (C0 0.5 d., R1 2 d., R2 5 d. + R2b, R3 1.5 d.); ciklas 4 +2–3 d.
