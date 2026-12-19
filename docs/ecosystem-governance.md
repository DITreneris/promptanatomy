# Ekosistemos valdymas (hub-and-spoke)

## Tikslas

Išlaikyti vieną brandą su 9-domenų ekosistema + discovery svetaine taip, kad domenai vienas kitą stiprintų, o ne konkuruotų SEO, GEO ir AI atsakymuose.

**Kanonas:** [ecosystem-canon.md](ecosystem-canon.md)

## Rolės

- `promptanatomy.app` — pagrindinis hub: kainodara, checkout, prieiga, konversija; LP rodo **6 spokes** (3+3 grid).
- `promptanatomy.site` — discovery: pilnas 9-domenų žemėlapis, maturity quiz, Prompt Builder; CTA į `.app`.
- `promptanatomy.cloud` — Enter (Adopt): onboarding, pirmoji pamoka → hub.
- `promptanatomy.info` — Use (Adopt): promptų biblioteka, kasdieniai workflow → hub.
- `promptanatomy.space` — Create (Apply): rinkodaros turinys → hub.
- `promptanatomy.help` — Hire (Apply): HR, atranka → hub.
- `promptanatomy.ceo` — Manage (Scale): vadovybė, operacijos → hub.
- `promptanatomy.pro` — Decide (Scale): B2B, enterprise → hub.
- `promptanatomy.blog` — Deepen (Learn): žinios, straipsniai (GEO + `.site`).
- `promptanatomy.lol` — atjungtas nuo hub 2026-12-19 (ne B2B ICP); žr. [ecosystem-canon.md](ecosystem-canon.md).

## SEO/GEO/AI taisyklės

1. Kiekvienas domenas turi savo pirminį intent ir nedubliuoja LP turinio 1:1.
2. Visi domenai naudoja nuoseklų brand identitetą (Organization faktai, kontaktas, tonas). Vardai, wordmark, spalvos, tipas: [design/brand-manual.md](design/brand-manual.md).
3. Kiekvienas domenas turi self-canonical; dubliuojami puslapiai perrašomi arba žymimi noindex.
4. Kryžminis linkinimas turi būti kryptingas. Kelias iš spoke atgal į `.app` yra entity footer ([sibling_memo.md](sibling_memo.md)). Header lockup grąžina į tą patį spoke ([design/brand-manual.md](design/brand-manual.md) §3.5).
5. Matavimas remiasi `ecosystem_outbound_click` įvykiais ir periodiniu KPI snapshot.
6. Hub → spoke nuorodos (kortelės, Footer Cloud/Pro, mobile drawer): `utm_source=app` + placement `utm_medium` (`ecosystem_card` / `ecosystem_site_map` / `footer_network` / `navbar_mobile`). `noopener` palikti; `noreferrer` nuimti (kitaip Vercel spoke’e rodo Direct). Atvirkštinė kryptis — [sibling_memo.md](sibling_memo.md) (`utm_source=<spoke>`).

## KPI minimumas (14 dienų ciklas)

- Outbound CTR į 6 spokes iš `ecosystem_card` (cloud, info, space, help, ceo, pro) pagal locale (LT/EN).
- Outbound CTR į `.cloud` ir `.pro` taip pat iš `footer_network`, `navbar_mobile` (papildomi placement).
- Outbound CTR į `promptanatomy.site` iš `ecosystem_site_map` (pilnas žemėlapis).
- Hub konversijos signalas: kainodara iš nav/hero/`#pricing` (ne ekosistemos sekcijos). `ecosystem_cta_pricing_click` **nebefire’ina** — LP hub CTA į `#pricing` pašalintas.
- Assisted conversion (srautas iš `.cloud/.pro` į `.app` ir checkout/success santykis).
- LT/EN split ir GEO split (LT vs US/EU) pagal įėjimo kanalą.

## GEO failai (hub `.app`)

Hub repozitorijoje (`059_home_page` / Vercel deploy):

| Failas | Paskirtis |
|--------|-----------|
| `frontend/src/site/geo-manifest.js` | Vienas šaltinis: ekosistemos URL, founder (Tomas Staniulis), Medium publikacijos, kainodara |
| `frontend/public/llms.txt` | Trumpas AI indeksas (atnaujinamas build metu) |
| `dist/llms-full.txt` | Pilnas indeksas: FAQ LT/EN, hero, ekosistema |
| `frontend/public/robots.txt` | AI + search bot leidimai |
| `frontend/index.html` | `Person` + Medium `Article` JSON-LD |

**Taisyklės:** llms failuose turi būti visi hub/spoke domenai + `promptanatomy.site` discovery, founder profiliai (LinkedIn, X, Medium), 2+ autorinės publikacijos (media diversity). Home JSON-LD `ItemList` sinchronizuojamas per `getEcosystemItemList()` ([geo-manifest.js](../frontend/src/site/geo-manifest.js), [SeoHead.jsx](../frontend/src/components/SeoHead.jsx)). Organization `sameAs` — [organization.js](../frontend/src/site/organization.js) + `index.html`.

### Spoke GEO minimum (ecosystem debt)

Spoke / discovery domains are **not** implemented in this hub repo. Each should eventually ship:

| Minimum | `.site` | `.blog` | Other spokes |
|---------|---------|---------|--------------|
| Self-canonical + own intent (no 1:1 LP clone) | Required | Required | Required |
| `robots.txt` (AI bots allowed) | Required | Required | Required |
| `llms.txt` (links checkout → `.app`) | Required | Required | Required |
| `sitemap.xml` + GSC property | Required | Required | When live |

**Priority:** `.site` → `.blog` → remaining spokes. Full checklist: [seo-geo-operations.md](seo-geo-operations.md) §J. Hub `sitemap.xml` must not list spoke URLs.

**Entity footer (QW1b):** sibling handoff — [sibling_memo.md](sibling_memo.md) (footer line → `.app`; shared copy contract, local UI).

---
