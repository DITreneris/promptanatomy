# SEO praktikų KISS–Marry–Kill analizė

Trumpa išvada iš interneto šaltinių (GitHub repo SEO, React/Vite SPA SEO) ir pritaikymas **Promptų Anatomija** projektui (Vite + React landing, LT/EN, Stripe).

**Social vs logo (kanonas):** `og:image` / `twitter:image` = `og-image-v3.jpg`; JSON-LD `Organization.logo` = `og-image.png`. Senų KISS/MARRY eilučių su `og-image.png` social meta neperrašyti — naudoti naujausią „Įgyvendinimo būsena (2026-07-25+)“ skyrių.

---

## Geriausios praktikos – santrauka

- **Daryti:** sitemap.xml, robots.txt, canonical, og:image meta (ir įkelti og-image.png), unikalūs title/description + noindex success ir cancel puslapiams.
- **Įgyvendinta (2026-03):** hreflang (SeoHead), dinaminis canonical ir pilnas `og:*` / `twitter:*` pagal route, locale-aware URL (`/`, `/lt`, `/en`), sitemap tik indeksuojamiems URL, `Course` + `Offer` schema, `llms.txt`. **2026-05-24 (GEO):** pilnas AI `robots.txt`, `llms-full.txt` (build), `geo-manifest.js`, founder `Person` + Medium `Article` JSON-LD, ekosistemos hub/spoke + publikacijos llms failuose. **Vėliau (GitHub UI):** repo description ir 5–10 topics (kai repo viešas — README jau turi SEO bloką).
- **Operacinis (2026-05):** po deploy patikrinti `GET https://www.promptanatomy.app/sitemap.xml` → **200** ir XML; keičiant `en.json` `legal.*` – `npm run build` ir sutikrinti `dist/privacy.html` / `dist/terms.html` su SPA (žr. [golden-legacy-standard.md](golden-legacy-standard.md), [deploy-and-webhook.md](deploy-and-webhook.md) §1.1).
- **Nedaryti:** migracija į SSR, sunkus pre-render, per daug GitHub topics, viešas hub Žodynėlis ([ADR-0002](decisions/0002-hub-glossary-wont.md)).

---

## 1. KILL (neimti / atidėti)

| Praktika | Kodėl KILL |
|----------|------------|
| **Perėjimas į SSR (Next.js ir pan.)** | Per didelė permaina stack'ui; jūsų tikslas – konversija ir mokėjimai, ne tūkstantis puslapių. Google gerai indeksuoja ir SPA, jei yra bazinė techninė SEO. |
| **Pilnas pre-render (Puppeteer / vite-plugin-prerender)** | Sudėtinga konfigūracija, lėtesnis build, daug priklausomybių. Landing su keliais route'ais to neprireikia pirmajai iteracijai. **Lengvas statinis body iš i18n į `#root` tame pačiame post-build skripte — MARRY ([ADR-0003](decisions/0003-static-first-byte-body.md)); tai ne prerender plugin.** |
| **20 GitHub topics** | Per daug – atrodo triukšmingai. Pakanka 5–10 tiksliai pasirinktų. |
| **Dinaminis sitemap su 100+ URL** | Projektas turi kelis statinius puslapius (/ , /success , /cancel). Paprastas statinis `sitemap.xml` užtenka. |
| **Atskiros subdomenų/kelio strategijos vien kalbai** | Dabar LT/EN per lang switcher – paprasčiau palikti vieną domeną + `hreflang` / `lang` atributai. |
| **Viešas hub Žodynėlis** (`/glossary`, per-term URL, `glossary.json` kopija, `/anatomy/` ungating) | Hub = konversija, ne wiki. Thin 1–2 sakinių puslapiai; sitemap nuo R3 — 22 URL (hub + `/playbooks`); be SSR; Žodynėlis = training produktas. [ADR-0002](decisions/0002-hub-glossary-wont.md). |

---

## 2. MARRY (verta įgyvendinti – tinka projektui)

| Praktika | Kodėl MARRY | Ką daryti | Būsena |
|----------|-------------|-----------|--------|
| **sitemap.xml** | Lengva, standartas, padeda paieškos varikliams rasti puslapius. | Pridėti `public/sitemap.xml` tik su canonical ir indeksuojamais URL. | Įgyvendinta |
| **robots.txt** | Valdo, ką crawleriai gali crawlinti; gali nurodyti sitemap. | Pridėti `public/robots.txt` su `Sitemap:`; 2026 AI bot sąrašas + `Disallow` API/transactional. | Įgyvendinta (2026-05) |
| **og:image** | Be nuotraukos dalijimasis socialuose atrodo silpnas. | 1200×630 px paveikslėlis, `<meta property="og:image">` + absoliutus URL. Meta įdėta; failą `og-image.png` įkelti į `frontend/public/`. | Meta įgyvendinta; paveikslas – įkelti |
| **GitHub: description + topics** | Jei repo bus viešas – geresnis atpažinamumas paieškoje. | Repo description + 5–10 topics: `react`, `vite`, `stripe`, `landing-page`, `prompt-engineering`, `i18n`. | Vėliau |
| **README pirmas blokas** | Ir žmonėms, ir paieškos varikliams – kas tai ir kam. | EN SEO blokas README viršuje (ekosistema, founder, publikacijos, FAQ). | Įgyvendinta (2026-05) |
| **hreflang / lang** | LT/EN – sumažina dubliavimą ir pagerina tikslinimą. | `SeoHead.jsx`: `<link rel="alternate" hreflang="lt|en|x-default">` ant home route'ų; canonical ir og:url dinamiškai pagal pathname. | Įgyvendinta |
| **Unikalūs title/description pagal route** | Success/cancel turi turėti atskirą meta. | `SeoHead.jsx` valdo Home, `/privacy`, `/terms`, `/success`, `/cancel` title/description + `robots`; atnaujina ir `twitter:*`. | Įgyvendinta |

---

## 3. KISS (minimaliai, greitai – „quick wins“)

| Praktika | Veiksmas | Būsena |
|----------|----------|--------|
| **Sitemap + robots** | Statinis `public/sitemap.xml` ir `public/robots.txt`; Vite build nukopijuos. | Įgyvendinta |
| **Vienas og:image** | PNG/JPEG 1200×630 į `public/og-image.png`, meta su absoliučiu URL. | Meta įgyvendinta; failas – įkelti |
| **GitHub** | 5–7 topics; description 1–2 sakiniai su raktažodžiais (kai repo viešas). | Vėliau |
| **Canonical** | `<link rel="canonical" href="https://www.promptanatomy.app/" />` pagrindiniam puslapiui. | Įgyvendinta |
| **Meta noindex** | Success/Cancel: `<meta name="robots" content="noindex, nofollow">` + unikalūs title/description. | Įgyvendinta |

---

## Prioritetų santrauka

1. **Daryti dabar (KISS + dalis MARRY):**  
   `sitemap.xml`, `robots.txt`, `og:image`, canonical pagrindiniam, unikalūs title/description success ir cancel (arba noindex).
2. **Vėliau:**  
   hreflang tvarkingumas, README + GitHub description/topics (kai repo bus viešas).
3. **Neimti:**  
   SSR migracija, sunkus pre-render, per daug GitHub topics, viešas hub Žodynėlis ([ADR-0002](decisions/0002-hub-glossary-wont.md)).

---

## Šaltiniai (santrauka)

- GitHub SEO: repo description, topics (iki 20, rekomenduojama 5–10), README struktūra ir raktažodžiai – [GitHub Docs](https://docs.github.com/articles/classifying-your-repository-with-topics), [Infrasity GitHub SEO 2025](https://infrasity.com/blog/github-seo).
- React/SPA SEO: meta tags (title, description, og:*), sitemap, robots.txt, Core Web Vitals; SPA ribotumas – crawleris mato shell, bet paprastam landing su geru meta ir sitemap pakanka – [DEV](https://dev.to/ali_dz/optimizing-seo-in-react-vite-project), [vite-plugin-sitemap](https://github.com/jbaubree/vite-plugin-sitemap).
- Og:image rekomendacijos: 1200×630, absoliutus URL – standartinė Open Graph praktika.

---

## Įgyvendinimo būsena (2026-03-14)

**Atlikta (KISS + MARRY + GEO):**

- **sitemap.xml** – `frontend/public/sitemap.xml` tik su indeksuojamais canonical URL: `/`, `/lt`, `/privacy`, `/terms`. `/en` – routable share URL, canonical → `/`, ne sitemap. `success` ir `cancel` palikti routable, bet išimti iš sitemap.
- **robots.txt** – `frontend/public/robots.txt` su `Sitemap:` nuoroda; **AI crawlerių leidimai (GEO):** GPTBot, Claude-Web, Google-Extended su `Allow: /`.
- **JSON-LD** – `frontend/index.html`: statiniai `Organization` ir `WebSite`. `frontend/src/components/SeoHead.jsx`: route-aware `WebPage`, o ant home route'ų – papildomai `Course` ir du aktyvūs `Offer` objektai (39 EUR, 99 EUR).
- **Canonical ir og:image** – `frontend/index.html`: fallback `<link rel="canonical">`, `<meta property="og:image">`, `<meta name="robots" content="index, follow">`. **Dinamiškai:** `SeoHead.jsx` nustato canonical, `robots`, `og:url`, `og:title`, `og:description`, `twitter:title`, `twitter:description`, `twitter:image` pagal route.
- **og:url ir Twitter Card** – `index.html`: fallback `og:url`, `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`; `SeoHead.jsx` juos pilnai atnaujina pagal locale ir route.
- **og:image failas** – įkeltas į `frontend/public/og-image.png`.
- **hreflang** – `SeoHead.jsx`: ant home route'ų (`/`, `/lt`, `/en`) injektuojami `hreflang="lt"` (→ /lt), `hreflang="en"` (→ /en), `hreflang="x-default"` (→ /). Og:locale ir og:locale:alternate pagal locale.
- **Locale-aware URL** – maršrutai `/lt` ir `/en`; Navbar logo ir „Home“ nuorodos pagal locale; perjungus kalbą – `navigate('/lt')` arba `navigate('/en')`, kad share'intas linkas atspindėtų kalbą.
- **Success/Cancel puslapiai** – unikalūs `metaTitle` ir `metaDescription` vertimuose (en/lt); `SeoHead.jsx` nustato `title`, `description`, `robots=noindex, nofollow` ir canonical į patį URL. Puslapių funkcionalumas nekeistas.
- **DUK (FAQ) skyrius** – `frontend/src/components/Faq.jsx`: sekcija `id="faq"`, 5 klausimai/atsakymai (nuo 2026-12-19; anksčiau 9) iš i18n `faq.title`, `faq.items` (LT/EN). Navbar nuoroda „DUK“ / „FAQ“ į `#faq`. **FAQPage JSON-LD** – dinamiškai injektuojamas į `<head>` per `useEffect` (turinis iš to paties `faq.items`), atnaujinamas pagal locale.
- **llms.txt** – `frontend/public/llms.txt` (atnaujinamas build metu): ekosistema, kūrėjas Tomas Staniulis, Medium publikacijos, kainodara.
- **llms-full.txt** – generuojamas į `dist/` build metu (`generate-geo-static.mjs`): pilnas FAQ (LT/EN), hero, pricing.
- **geo-manifest.js** – `frontend/src/site/geo-manifest.js` — GEO URL ir founder vienas šaltinis.

**Vėliau (GitHub UI):** repo About description + topics. **Spoke domenai:** atskiri llms.txt (žr. ecosystem-governance).

---

## Įgyvendinimo būsena (2026-05-24)

- **robots.txt** – pilnas 2026 AI/search bot sąrašas; `Disallow: /api/`, `/success`, `/cancel`.
- **llms-full.txt**, `privacy.md`, `terms.md`, `index.en.md`, `index.lt.md` – build script.
- **JSON-LD** – `Person` (#founder), 2× Medium `Article`, `Organization.founder` (`index.html`).
- **vercel.json** – llms-full / md rewrite išimtys, `text/plain`, `Link: rel=describedby`.
- **CI** – GEO smoke check.

---

## Įgyvendinimo būsena (2026-06-06, post-hub SEO/GEO)

- **JSON-LD ItemList** — [SeoHead.jsx](../frontend/src/components/SeoHead.jsx): 8 items (7 spokes + `promptanatomy.site` discovery) iš `getEcosystemItemList(routeLocale)`; locale-aware spoke URLs.
- **llms.txt / llms-full.txt** — [generate-geo-static.mjs](../frontend/scripts/generate-geo-static.mjs): `ECOSYSTEM_DISCOVERY` eilutė ekosistemos bloke.
- **index.html** — `<link rel="alternate" type="text/plain" href=".../llms.txt">` papildomai prie `vercel.json` `rel=describedby`.
- **sitemap.xml** — **neplėsti** spokes. Nuo R3 (2026-12-21) hub sitemap turi 22 URL: `/`, `/lt`, `/privacy`, `/terms`, `/playbooks/`, `/playbooks/lt/` ir indeksuojami rolių EN/LT puslapiai, įskaitant people HR satelitus. `tools.html` ir `tools-lt.html` lieka noindex ir ne sitemap. GSC: žr. [seo-geo-operations.md](seo-geo-operations.md).
- **CI** — GEO smoke: `promptanatomy.site`, `/playbooks/people/en/` grep `dist/llms-full.txt`; `llms*.txt` neturi turėti 301 spoke domenų (`.cloud`, `.info`, `.space`, `.help`, `.ceo`).

---

## Įgyvendinimo būsena (2026-07-25, SEO/GEO hardening)

- **Organization.sameAs** — [organization.js](../frontend/src/site/organization.js) `ORG_SAME_AS` + [index.html](../frontend/index.html), including YouTube `https://www.youtube.com/@promptanatomy`; operator follow-up: LinkedIn Company, Wikidata Q-ID ([seo-geo-operations.md](seo-geo-operations.md) §G).
- **llms.txt Answer.AI** — H1, `>` blockquote, curated `[name](url): note` lists, `## Optional`; CI greps blockquote + Home EN + Full LLM index.
- **Signal hygiene** — `/en` `og:url` → `/`; home `dateModified` ← `LAST_UPDATED` (2026-07-25); social meta `og-image-v3.jpg`, JSON-LD logo `og-image.png`. Home share title = **AI Training System**.
- **FAQ extractability** — answer-first openings on FAQ items #1, #3, #6, #7 (EN/LT).
- **Ops loop** — Bing/IndexNow, freshness checklist, [geo-citation-scorecard.md](templates/geo-citation-scorecard.md), spoke GEO minimum §J.
- **KILL unchanged** — no SSR/Next.js; no spokes in hub sitemap.

### Atnaujinimas 2026-08-05 (paid-traffic gate)

- **Training GEO copy** — [geo-manifest.js](../frontend/src/site/geo-manifest.js): `/anatomy/` = modules **1–12** (`build:corporate12`); Stripe Core checkout = **1–6**; M7–9 = operator/cohort upgrade, M10–12 = operator/corporate grant. `LAST_UPDATED` → `2026-08-05`.
- **KILL unchanged** — hub sitemap still 4 URLs; no SSR.

### Atnaujinimas 2026-08-13 (hub glossary WON’T)

- **Viešas Žodynėlis ant `.app`** — nedaromas. SOT: [ADR-0002](decisions/0002-hub-glossary-wont.md). Roadmap **D.3** (`VITE_GLOSSARY_URL` / Navbar „Repo“) lieka optional studentų UX, ne SEO katalogas.
- **KILL unchanged** — no SSR/Next.js; hub sitemap still 4 URLs; no public `/glossary`.

### Atnaujinimas 2026-09-10 (MON-SEO share crawlers)

- **Origin `robots.txt`** — 5 share grupės (`facebookexternalhit`, `Facebot`, `Twitterbot`, `LinkedInBot`, `WhatsApp`) `Allow: /anatomy/` prieš `*`. `*` vis dar `Disallow: /anatomy/`. Sitemap be `/anatomy/`. Training HTML `noindex` neliestas. `FacebookBot` (AI retrieval) ≠ `facebookexternalhit` (share scrape).
- **KILL unchanged** — no SSR; no `/anatomy/` in hub sitemap; no `Allow: /anatomy/` for `*`.

### Įgyvendinimo būsena (2026-09-15, LT first byte)

- **`/lt` first-byte copy** — [generate-locale-static.mjs](../frontend/scripts/generate-locale-static.mjs) patches `title`, `description`, `og:*`, `twitter:*`, `og:image:alt` from `lt.json` / `en.json`. Crawlers that skip JS now see LT meta on `/lt` instead of the EN shell.
- **`llms.txt` `## LT`** — [geo-manifest.js](../frontend/src/site/geo-manifest.js) `TOPICS_LT` + `LLMS_LT_SUMMARY`; [generate-geo-static.mjs](../frontend/scripts/generate-geo-static.mjs) emits the block before `## Optional`.
- **`rel=describedby`** — [vercel.json](../vercel.json) Link header on `/` **and** `/lt`.
- **CI** — GEO smoke asserts 4-URL sitemap (no spokes / `/anatomy/` / success-cancel) and `dist/lt.html` is LT (`lang="lt"`, no EN description).
- **`LAST_UPDATED`** → `2026-09-15`.
- **KILL unchanged** — no SSR/Next.js; hub sitemap still 4 URLs; no public `/glossary`; no spokes in hub sitemap.

### Įgyvendinimo būsena (2026-10-14, six-block GEO definitions)

- **Kontekstas** — penki išoriniai auditai (CRO / GEO / E-E-A-T / intl / tech SEO) + 2026-10 scorecard: `llms.txt` vardino „Six-Block Method“, bet neapibrėžė blokų; varikliai citavo spoke penkių dalių schemą kaip kanoną (#22/#23) arba Role/Context/Goal sąrašus (#1/#6/#16/#20).
- **`SIX_BLOCKS` + `SIX_BLOCK_SUMMARY` + `QUICK_MODE_NOTE`** — [geo-manifest.js](../frontend/src/site/geo-manifest.js): šeši vieno sakinio apibrėžimai EN/LT su raktažodžiais, citatai tinkama pastraipa, ir aiškus mapping vaidmuo→META, kontekstas→INPUT, mąstymas→REASONING, rezultatas→OUTPUT, kokybės kontrolė→QUALITY (ADVANCED tik pilnoje metodikoje). REASONING = stebimi kriterijai, ne chain-of-thought exposure.
- **Artefaktai** — [generate-geo-static.mjs](../frontend/scripts/generate-geo-static.mjs): `llms.txt` `## Method` (po `## Main`) + LT blokai `## LT`; `llms-full.txt` `## Six-Block Method (EN)` / `## Šešių blokų metodika (LT)` prieš `Training product`; `index.en.md` / `index.lt.md` blokų sąrašas. `LAST_UPDATED` → `2026-10-14`.
- **Organization identity** — `areaServed: ["EU", "LT"]` [organization.js](../frontend/src/site/organization.js) + [index.html](../frontend/index.html); `legal.termsScope` EN/LT: JAV pašto adresas – tik korespondencijai, paslaugos ir registracija – ES. Adresas lieka (owner sprendimas 2026-10-14).
- **CI** — GEO smoke: `## Method` `llms.txt`, `REASONING` + `Quick mode` `llms-full.txt`, `areaServed` `dist/index.html`.
- **Neimta iš auditų** — email „Check“ ≠ signup gate (pirkimas → Stripe tiesiogiai), hreflang/canonical „contracts“ (jau yra nuo 2026-09-15), nauji `/methodology` / `/about` / `/lt/di-mokymai-*` URL, EU AI Act puslapiai. Statinis body pirmame baite — atskiras ADR (Banga 2).
- **KILL unchanged** — no SSR/Next.js; hub sitemap still 4 URLs; no public `/glossary`; no spokes in hub sitemap.

### Įgyvendinimo būsena (2026-12-19, Promptanatomy 2.0)

- **Spoke domenai hub sitemap'e** — neįtraukiami (nepakito).
- **`/playbooks/*`** — hub URL, ne spoke domenai. R3 (2026-12-21): sitemap ir CI `loc` = 22. Spoke hostai `<loc>` viduje vis dar draudžiami.
- **`/lt/privacy`** — puslapio nėra. `/lt/privacy` ir `/lt/terms` (su ir be `/`) 308 į `/privacy` ir `/terms` (PR #130, live 2026-12-19). Legal lieka `/privacy` ir `/terms`.
- **KILL unchanged** — no SSR/Next.js; no public `/glossary`; no spoke domains in hub sitemap.

---

*Dokumentas: `docs/SEO-KISS-Marry-Kill.md`. Atnaujinta pagal projekto būseną ir viešas SEO praktikas.*
