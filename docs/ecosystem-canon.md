# Ekosistemos kanonas (hub-and-spoke)

**Vieta:** vienas sutartas 9-domenų + discovery modelis `.app` repozitorijoje. Vaiko repo [DITreneris/site](https://github.com/DITreneris/site) (`promptanatomy.site`) — pilnas žemėlapis ir quiz; čia tik kanonas, kurį sinchronizuojame su `geo-manifest.js` ir i18n.

**Susiję:** [ecosystem-governance.md](ecosystem-governance.md), [frontend/src/site/geo-manifest.js](../frontend/src/site/geo-manifest.js), [golden-legacy-standard.md](golden-legacy-standard.md).

---

## 1. Domenų rolės

| Domenas | Stadija | Fazė | Rolė |
|---------|---------|------|------|
| `promptanatomy.app` | Hub | — | Kainodara, checkout, prieiga, konversija |
| `promptanatomy.app/anatomy/` | Produktas | — | Mokymų SPA (M1–12, `build:corporate12`) |
| `promptanatomy.site` | Discovery | — | Pilnas žemėlapis, maturity quiz, Prompt Builder |
| `/playbooks/daily/` (buvęs `.cloud`) | 1. Enter | Adopt | Onboarding, pirmoji pamoka |
| `/playbooks/library/` (buvęs `.info`) | 2. Use | Adopt | Promptų biblioteka, kasdieniai workflow |
| `/playbooks/marketing/` (buvęs `.space`) | 3. Create | Apply | Rinkodaros turinys |
| `/playbooks/people/` (buvęs `.help`) | 4. Hire | Apply | HR, atranka, personalas |
| `/playbooks/executives/` (buvęs `.ceo`) | 5. Manage | Scale | Vadovybė, operacijos |
| `promptanatomy.pro` | 6. Decide | Scale | B2B, enterprise skalė |
| `promptanatomy.blog` | 7. Deepen | Learn | Žinios, straipsniai, canvas |

**Pipeline:** Enter → Use → Create → Hire → Manage → Decide → Deepen

**Perkelta į hub 2026-12-19 (Promptanatomy 2.0, 3 ir 5 bangos):** `.cloud`, `.info`, `.space`, `.help`, `.ceo` turinys gyvena `www.promptanatomy.app/playbooks/<rolė>/` (hub kopija = SOT). Spoke domenai daro pilną 301 (įskaitant `/api/*`) per kiekvieno spoke repo `vercel.json`; spoke repo užšaldyti, jų funkcijos, Stripe nuorodos, produktai, webhook'ai ir slaptieji env pašalinti (buvo tik testiniai pirkimai). Patikra: `npm run check:spokes`.

| Buvęs domenas | EN | LT |
|---------------|----|----|
| `.cloud` | `/playbooks/daily/` | `/playbooks/daily/lt/` |
| `.info` | `/playbooks/library/en/` | `/playbooks/library/lt/` |
| `.space` | `/playbooks/marketing/en/` | `/playbooks/marketing/lt/` |
| `.help` | `/playbooks/people/en/` | `/playbooks/people/lt/` |
| `.ceo` | `/playbooks/executives/en/` | `/playbooks/executives/lt/` |

**Atjungta 2026-12-19 (Promptanatomy 2.0, 1 banga):** `promptanatomy.lol` (Play) nebėra kanone — ne B2B ICP. Domenas gyvas, bet hub'as, `llms.txt` ir JSON-LD į jį nebenukreipia. `promptanatomy.online` kanone niekada nebuvo.

---

## 2. Kas rodoma `.app` LP

- **6 kortelės** Ecosystem sekcijoje (`#ekosistema`): penki hub keliai `/playbooks` (daily, library, marketing, people, executives) ir `.pro` — layout **3+3** (`lg:grid-cols-3`). Hero, Navbar ir Footer „Cloud“ nuoroda veda į `/playbooks/daily/` (LT — `/playbooks/daily/lt/`), tame pačiame skirtuke, be UTM.
- **Likę spoke domenai:** `.pro`, `.blog`, ir `.site` (discovery). Penkios rolės gyvena hub keliuose, ne spoke domenuose.
- **Antrinė nuoroda** (`ecosystem.mapLink`, LT „Peržiūrėti ekosistemą“) į `promptanatomy.site/#ecosystem` — discovery (9 domenai + quiz).
- **blog** — tik GEO (`geo-manifest`, `llms.txt`), ne LP kortelėse.

---

## 3. Sinchronizacijos taisyklės

1. Spoke URL keičiami **pirmiausia** `en.json` / `lt.json` (`ecosystem.items`), tada `geo-manifest.js` (`ECOSYSTEM_SPOKES`), tada `npm run build` (`llms.txt`, `llms-full.txt`).
2. HR kanoninis adresas: EN **`www.promptanatomy.app/playbooks/people/en/`**, LT **`www.promptanatomy.app/playbooks/people/lt/`** (`promptanatomy.help` daro 301 į EN).
2a. `frontend/scripts/sync-playbooks.mjs` reikalauja `--force`: be jo skriptas neveikia, nes pilnas sync perrašytų hub redakciją.
3. `ECOSYSTEM_DISCOVERY` / `ECOSYSTEM_DISCOVERY_SITE` — marketing žemėlapis, ne spoke; įtrauktas į llms ir JSON-LD `ItemList` (8-as elementas).
4. `SeoHead.jsx` — `getEcosystemItemList(routeLocale)` (7 spokes + discovery); ne hardcoded URL.
5. PostHog: `ecosystem_card` (5 playbooks + `.pro`; `target` = kortelės URL), „Cloud“ paspaudimai lieka `target: promptanatomy_cloud` dėl laiko eilučių tęstinumo, `ecosystem_site_map` (→ `.site`). Kainodaros CTA ekosistemos sekcijoje nėra (`ecosystem_cta_pricing_click` nebefire’ina).
6. GSC operacijos — [seo-geo-operations.md](seo-geo-operations.md).

---

## 4. Intent atskyrimas (nekonkuravimas)

- **`.app`** — pirk ir prisijunk; penkios rolės yra hub `/playbooks/*` keliai, `.pro` lieka atskiras spoke.
- **`.site`** — paaiškink ekosistemą, quiz, Anatomizer demo; CTA atgal į `.app`.
- Likę spoke domenai (`.pro`, `.blog`, `.site`) — savo canonical ir turinys; nedubliuoti LP 1:1. Penki buvę spoke domenai daro 301 į hub `/playbooks/*`.
