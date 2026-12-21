# Promptanatomy 2.0 — /playbooks turinio planas

**Būsena:** 2026-12-21. C0, R1, 301, R2 ir R3 kodas padaryti lokaliai (neįkelta). **Kitas žingsnis:** Tomo peržiūros #2–#7 ir GSC 404/redirect stebėsena. **Susiję:** [ecosystem-canon.md](ecosystem-canon.md), [SEO-KISS-Marry-Kill.md](SEO-KISS-Marry-Kill.md), [frontend/scripts/sync-playbooks.mjs](../frontend/scripts/sync-playbooks.mjs).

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
| people | `.help` | `/playbooks/people/{en,lt}/` + 3 `hr-ai-prompts/*` kiekviena kalba | EN, LT | 3, po Stripe |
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
- [x] R2/R3 kodas (2026-12-21): executives LT nebekrauna `commerce.js`; og `og-brief.png`; library diagrama `ecosystem-hub.svg`; playbook Alameda nuimta. Tomo #2–#7 dar ne.
- [x] Tomo peržiūra #1 (2026-12-19: OK; FAQ JSON-LD pataisa #126, hub DUK 5 + teisinis tekstas #127).
- [x] **Stripe (2026-12-19, CLI live):** all-time patikra .space/.ceo/.help (4 apmokėjimai, ~$40, paskutinis 2026-09-05) → 8 Payment Links išjungti, 8 produktai/kainos archyvuoti, 3 spoke webhook'ai `disabled`, 1 open session expired. Hub (€39/99/149/199, `.app` webhook) ir `.online` nepaliesti.
- [x] 301 banga 5 (.cloud, .info) ir banga 3 (.space, .help, .ceo) — spoke Vercel projektuose, pilnas redirect įskaitant `/api/*` (Stripe istorijoje tik testiniai pirkimai). Hub `/lt/privacy` ir `/lt/terms` 308 į `/privacy` ir `/terms` (PR #130, live 2026-12-19). Spoke `.info` / `.ceo` / `.space` LT privatumas dar 301 į `/lt/privacy` (tada hub hop į `/privacy`); tiesioginis spoke 301 į `/privacy` laukia spoke deploy. Apex → www 308; spoke `api/` ir GitHub Pages deploy workflow pašalinti, slaptieji env ištrinti. Patikra: `npm run check:spokes`.
- [x] Hub kanono PR `pa2/canon-playbooks` (2026-12-19): ekosistemos kortelės, Hero/Navbar/Footer „Cloud“, `geo-manifest.js` ir `llms*.txt` → `/playbooks`; CI draudžia spoke domenus `llms*.txt`; `sync-playbooks.mjs` reikalauja `--force`; inzinerija v1.6.9 (`e987281`).

### R2 — redakcija (po vieną, pagal srautą)
Bendri kriterijai kiekvienam:
- ICP: JAV → ES/LT B2B (valiuta €, be Alameda, be EEO/US teisės, LT pavyzdžiai LT puslapyje).
- 6 blokų kanonas: Quick mode 5 dalys aiškiai susietos su 6 blokais (Meta · Input · Output · Reasoning · Quality · Advanced).
- LT/EN paritetas: tie patys skyriai ir promptų skaičius.
- Tonas pagal [language-guidelines-en-lt.md](language-guidelines-en-lt.md).

- [ ] **daily** (`.cloud`, 912 PV / 90 d.) → Tomo peržiūra #2.
  - [x] Redakcija (2026-12-19): schemos 5 žingsniai pažymėti META/INPUT/OUTPUT/REASONING/QUALITY + ADVANCED pastaba; „Prompt Anatomy“ / „Promptų Anatomija“; CTA tame pačiame skirtuke į `/` ir `/#pricing` (LT `/lt`), be `utm_source=cloud`; „Executives playbook“ / „Vadovų playbook’as“ → `/playbooks/executives/`; Alameda pašalinta (taip pat `tools*.html`); JSON-LD be atskiro Organization/WebSite — `publisher`/`isPartOf` → hub `#organization`/`#website`; LT og/twitter tekstai LT.
  - [x] Santraukos PDF (2026-12-21): abu failai be `promptanatomy.cloud`; matomas domenas `promptanatomy.app`, nuoroda į `/playbooks/daily/` ir `/playbooks/daily/lt/`. `tools.html` / `tools-lt.html` lieka `noindex`.
- [ ] **library** (`.info`, 377 PV) → #3. 8 promptai jau LT ir EN.
  - [x] R2 kodas (2026-12-21): Alameda nuimta; publisher → hub; ekosistema `ecosystem-hub.svg`; REASONING/QUALITY + ADVANCED pastaba. Tomo #3 dar ne.
- [ ] **people** (`.help`) — EN redakcija → #4; **R2b:** LT vertimas `/playbooks/people/lt/` + 3 HR puslapiai, LT indekso kortelė → LT. Žingsniai: §5.3.
  - [x] EN ICP (2026-12-21): `lang=en`, EU/LT pavyzdžiai, €, `sameAs` kaip `organization.js`. Tomo #4 dar ne.
  - [x] R2b kodas (2026-12-21): `/playbooks/people/lt/` + 3 HR puslapiai; `lt.json` ir `geo-manifest.js` rodo į LT. Hiring forma krauna `sot.json`; LT etiketės ir tokenai — `generator.js` `LT_HIRING_FIELDS` (`?v=1.6.10`). Tomo #4 dar ne.
- [ ] **executives** (`.ceo`) — LT copy ir commerce; `noindex` nuimti tik R3 → #5. Žingsniai: §5.4.
  - [x] R2 kodas (2026-12-21): LT nebekrauna `commerce.js`; og `og-brief.png`; Alameda nuimta; €. LT pavyzdžiai ir formų etiketės lietuviškai. Tomo #5 dar ne.
- [ ] **marketing** (`.space`) → #6. Korekcija 2026-12-21: puslapyje 4 promptai (`prompt1`, `prompt2`, `prompt3`, `prompt5`), LT kūnai jau yra. Nebėra darbo „LT kūnai 4, 6–10“.
  - [x] R2 kodas (2026-12-21): Alameda nuimta; publisher → hub; EN prompt5 € ir neutrali kalba. Tomo #6 dar ne.

### R3 — QA, SEO, matavimas (visi kartu)
- [x] canonical / hreflang / JSON-LD → hub; `noindex` nuimti nuo executives LT. (2026-12-21 kodas. Tomo #7 dar ne.)
- [x] Sitemap: 22 URL, įskaitant `/playbooks/` ir `/playbooks/lt/`; CI `loc` = 22; SEO KMK ir seo-geo-operations atnaujinti. `tools.html` ne sitemap.
- [x] `llms.txt` / `llms-full.txt`: `## Playbooks` skiltis iš `geo-manifest.js`.
- [x] PostHog: `playbook_view`, `playbook_copy`, `playbook_cta_team` per `/playbooks/ph.js` (projektas 155249). Raktas rašomas tik į `dist`.
- [x] a11y smoke ir Lighthouse (desktop + mobile) ant penkių rolių EN (2026-12-21: accessibility 100, SEO 100); marketing hero ir daily memai naudoja webp. Tomo #7 dar ne.
- [ ] GSC: 404 / redirect stebėsena 2 sav. po 301. Stebėjimas iki ~2027-01-02, ne kodas.
- [ ] Tomo peržiūra #7.

### Ciklas 4 — DE, ET, JA, LV, ZH (ateityje)
- Apimtis: `library` (spoke jau turi šias versijas). Kiti playbook'ai — tik jei rodikliai pateisins.
- Importas: `sync-playbooks.mjs library` be `dropLocales` **į atskirą katalogą arba tik naujoms kalboms** (nes hub kopija = SOT — pilnas sync perrašytų EN/LT redakciją).
- Tada R1–R3 naujoms kalboms, hreflang grąžinti, kalbų meniu, `locale-nudge` `SHIPPED`.
- Iki tol: `.info` `/de/ /et/ /ja/ /lv/ /zh/` → 301 į `/playbooks/library/en/` (5 bangos dalis).

## 4. Laikas

C0, R1, R2 ir R3 kodas padaryti 2026-12-21 (lokaliai, neįkelta). Liko Tomo peržiūros #2–#7. GSC stebėsena eina lygiagrečiai iki ~2027-01-02. Ciklas 4 vis dar +2–3 d. ir ne šioje eilėje.

## 5. Kas toliau

R2 ir R3 kodas padarytas 2026-12-21. Žemiau — peržiūros sąrašas, ne atviras implementacijos eilė. Tomo #2–#7 dar ne. `sync-playbooks.mjs` šiam ciklui nenaudoti — pilnas sync perrašo hub redakciją.

Hub legal adresas (Alameda, korespondencijai) lieka `organization.js` ir LP footer. Playbook puslapiai jo nekartoja: `publisher` / `isPartOf` rodo į hub `#organization` ir `#website`, kaip jau padaryta daily.

### 5.0 Teisinis hopas (lygiagrečiai, R2 neblokuoja)

`.info`, `.ceo` ir `.space` LT privatumas vis dar 301 į `/lt/privacy`; hub tada 308 į `/privacy` (PR #130). Tiesioginis spoke 301 į `/privacy` yra lokalus ir neįkeltas. Prieš įkėlimą paklausti. Ta pačia taisykle patikrinti `.cloud` ir `.help`.

### 5.1 Daily — #2

Kodas (2026-12-21): abu PDF be `promptanatomy.cloud`; URI į `/playbooks/daily/` ir `/playbooks/daily/lt/`. `tools.html` ir `tools-lt.html` lieka `noindex, follow` ir ne sitemap.

A leftover (2026-12-21, lokaliai): LT daily ir `tools-lt.html` brand **Promptų Anatomija**; LT OG `og-promptanatomy-lt.png`; EN suši `Output` / `Reasoning`. Tomo peržiūra #2 vis dar atvira.

B leftover (2026-12-21, lokaliai): LT daily CTA mygtukai ir nuorodos bendratimi (`Pradėti`, `Atidaryti`, `Peržvelgti`, `Atsisiųsti`, `Žiūrėti`); `tools-lt.html` `Grįžti į pamoką`. Antraštės lieka tu liepiamąja. Tomo peržiūra #2 vis dar atvira.

### 5.2 Library — #3

Kodas (2026-12-21): Alameda nuimta; publisher → hub; `ecosystem-hub.svg`; 8 promptai EN/LT su REASONING/QUALITY ir ADVANCED pastaba; `$` → €. Promptų neversti iš naujo.

Tomas peržiūra #3.

### 5.3 People — #4, tada R2b

Kodas (2026-12-21): EN `lang=en`, EU/LT pavyzdžiai, €. `/playbooks/people/lt/` ir trys LT HR puslapiai yra; `lt.json` ir `geo-manifest.js` `urls.lt` rodo į LT. Hiring forma vėl krauna laukus iš `sot.json`; LT puslapyje lietuviškos etiketės. PDF checkout negrąžintas. Review pataisos: JSON-LD `publisher`/`isPartOf` → hub; LT manifest; `index.md` alternate nuimti; viešas `sot.json` be PDF/$ /Alameda/buy vitrinos.

Tomas peržiūra #4 ant EN, tada trumpa LT patikra. R2b yra to paties teksto vertimas, be naujo numerio.

### 5.4 Executives — #5

Kodas (2026-12-21): LT nebekrauna `commerce.js`; og `og-brief.png`; Alameda nuimta; €; LT pavyzdžiai lietuviškai. R3 nuėmė LT `noindex`. PDF vitrina negrąžinta. Viešas `sot.json` be `pdfStorefront` / `stripePaymentLinks`; EN Person `worksFor` → hub `#organization`.

Tomas peržiūra #5.

### 5.5 Marketing — #6

Kodas (2026-12-21): keturi promptai (`prompt1`, `prompt2`, `prompt3`, `prompt5`); Alameda nuimta; publisher → hub; EN prompt5 € ir neutrali kalba. Hero `brief-sample-satori.webp`. `og-v2.jpg` lieka og:image.

Tomas peržiūra #6.

### 5.6 R3 — kodas padarytas, #7 dar ne

Kodas (2026-12-21, lokaliai): canonical / hreflang / JSON-LD → hub; executives LT `index,follow`; sitemap 22 URL; CI `loc` = 22; `llms.txt` `## Playbooks`; PostHog `playbook_view` / `playbook_copy` / `playbook_cta_team`; webp; a11y 100 ir SEO 100 ant penkių EN rolių (desktop + mobile, local preview).

Atvira:
1. GSC: 404 ir redirect grandinės iki ~2027-01-02. Stebėjimas, ne kodas.
2. Po deploy: GSC/Bing sitemap resubmit (dabar live dar 4 URL, kol R3 neįkeltas).
3. Tomas peržiūra #7.

### 5.7 Ne šis ciklas

- Ciklas 4 (DE, ET, JA, LV, ZH) — tik library, importas į atskirą katalogą, ne pilnas sync.
- `.site` → `/tools`, `.blog` → `/insights` vėliau, `.pro` užšaldytas (unlink seka, 2026-12-19).
- Magic link lieka naršyklėje, nesiunčiamas el. paštu. Vieši planai lieka Starter ir Core. FAQ lieka 5. Sitemap nuo R3 — 22 URL.
- Canvas `promptanatomy-2-0-migration-kmk` fazės 0 ir 3 (nuoroda el. paštu, Starter išimti, 399 → 990) yra 2026-12-19 rekomendacija, ne šis vykdymo planas.
