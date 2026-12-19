# Prompt Anatomy – AI Training System (Home / Hub)

**Live site:** https://www.promptanatomy.app  
**LLM index:** https://www.promptanatomy.app/llms.txt | **Full index:** https://www.promptanatomy.app/llms-full.txt  
**Founder:** Tomas Staniulis — [LinkedIn](https://www.linkedin.com/in/staniulis) · [X](https://x.com/TStaniulis_NFT) · [Medium](https://medium.com/@tomas.staniulis76)

Bilingual (LT/EN) landing hub for AI prompt engineering training, Stripe checkout, and ecosystem routing. Stack: Vite + React, FastAPI/Stripe, Vercel.

| Domain | Role |
|--------|------|
| [promptanatomy.app](https://www.promptanatomy.app) | Hub — pricing, checkout, access |
| [promptanatomy.app/anatomy/](https://www.promptanatomy.app/anatomy/) | Training app (M1–12 corporate12; Stripe checkout max 6, operator/Supabase grants tier 9/12) |
| [promptanatomy.site](https://promptanatomy.site) | Ecosystem map, quiz, Prompt Builder (discovery) |
| [/playbooks/daily/](https://www.promptanatomy.app/playbooks/daily/) | Enter — first lesson (`promptanatomy.cloud` 301s here) |
| [/playbooks/library/](https://www.promptanatomy.app/playbooks/library/en/) | Use — prompt library (`promptanatomy.info` 301s here) |
| [/playbooks/marketing/](https://www.promptanatomy.app/playbooks/marketing/en/) | Create — content / marketing (`promptanatomy.space` 301s here) |
| [/playbooks/people/](https://www.promptanatomy.app/playbooks/people/en/) | Hire — HR / recruitment (`promptanatomy.help` 301s here) |
| [/playbooks/executives/](https://www.promptanatomy.app/playbooks/executives/en/) | Manage — operations center (`promptanatomy.ceo` 301s here) |
| [promptanatomy.pro](https://promptanatomy.pro/) | Decide — B2B / enterprise scale |
| [promptanatomy.blog](https://promptanatomy.blog/) | Deepen — knowledge hub |

**Version:** parent **1.5.0** (`frontend/package.json`); training submodule pin — [docs/golden-legacy-standard.md](docs/golden-legacy-standard.md) §4 (`e987281` / tag v1.6.9).

### Publications (founder)

- [Beyond the Chatbox: Mastering the Prompt Anatomy AI Operating System](https://medium.com/@tomas.staniulis76/beyond-the-chatbox-mastering-the-prompt-anatomy-ai-operating-system-ad955724804e)
- [Context Architecture Will Define AI Winners in 2026](https://medium.com/@tomas.staniulis76/context-architecture-will-define-ai-winners-in-2026-73b0dadab300)

### FAQ (quick)

| Question | Answer |
|----------|--------|
| What is Prompt Anatomy? | An AI training system for business: 6-block methodology, interactive training, prompt library. |
| Languages? | Lithuanian and English (`/lt`, `/en`). |
| Pricing? | Starter 39 EUR, Core 99 EUR — one-time, lifetime access. |
| Where is training? | `/anatomy/` after purchase; access via email (no password). |

---

# Promptų Anatomija – Home (pardavimų puslapis)

Marketinginis tinklalapis ir minimalus backend mokėjimams per Stripe. Tikslas: konvertuoti lankytojus ir rinkti mokėjimus už mokymų turinį „Promptų anatomija“.

## Struktūra

- **frontend/** – Vite + React, landing puslapis, pricing, CTA → Stripe Checkout, puslapiai `/success` ir `/cancel`.
- **api/** (Vercel) – **produkcijos API** tame pačiame domene: `create-checkout-session.js`, `access.js`, `stripe-webhook.js`, `generate-access-link.js`, `verify-access.js`, `success-redirect.js`, shared `lib/supabase-access.js`. Deploy: [docs/deploy-and-webhook.md](docs/deploy-and-webhook.md).
- **backend/** – FastAPI lokaliai ir CI (`pytest`): `GET /health`, `GET /api/access`, `GET /api/success-redirect`, `POST /api/create-checkout-session`, `POST /api/webhooks/stripe`, `POST /api/validate-token-limit`. Pydantic Settings (`backend/core/config.py`). Supabase `user_access` schema: [supabase/migrations/](supabase/migrations/), santrauka: [docs/supabase-user-access.sql](docs/supabase-user-access.sql).
- **apps/prompt-anatomy/** – mokymų app (SPA) kaip git submodulis iš [DITreneris/inzinerija](https://github.com/DITreneris/inzinerija); pasiekiamas per `/anatomy/` tame pačiame domene (Vercel build į `frontend/dist/anatomy/`; senas `/anatomija/` → 308).

## Reikalavimai

- Node.js 18+ (frontend)
- Python 3.10+ (backend)
- Stripe paskyra (test režimui – test raktai)

## Greitas startas

### 0. Clone ir submodulis

Repozitorijoje yra submodulis `apps/prompt-anatomy` (inzinerija). Po clone įsitikinkite, kad jis įkeltas:

```bash
git clone --recurse-submodules <repo-url>
```

Arba po įprasto `git clone`:

```bash
git submodule update --init --recursive
```

**Submodulio atnaujinimas** (į naujausią inzinerija `main`): `cd apps/prompt-anatomy && git pull origin main`, tada iš repo šaknies `git add apps/prompt-anatomy && git commit -m "chore: update prompt-anatomy submodule"`.

### 1. Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Redaguokite .env: STRIPE_*, FRONTEND_ORIGIN; MVP upgrade – SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (žr. lentelę žemiau)
uvicorn main:app --reload --port 8000
```

Backend: `http://localhost:8000`. Health: `GET http://localhost:8000/health`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Jei backend kitame porte – nustatykite VITE_API_URL (default http://localhost:8000)
npm run dev
```

Frontend: `http://localhost:5173`

### 3. Stripe

- **Dashboard (Phase 1 – produkcija):** du vienkartiniai Price – **39 EUR** (Starter, plan 1 → `highest_plan` 3) ir **99 EUR** (Core, plan 2 → 6). Env: `STRIPE_PRICE_ID_PLAN_1`, `STRIPE_PRICE_ID_PLAN_2`. Apimtis: [docs/phase-1-scope.md](docs/phase-1-scope.md). Planai 3/4 (149/199 EUR, `PLAN_3`/`PLAN_4`) – Phase 2 / ne LP checkout (žr. CHANGELOG 1.4.1).
- **Webhook (lokaliai):** Stripe CLI → FastAPI:
  ```bash
  stripe listen --forward-to localhost:8000/api/webhooks/stripe
  ```
  Pasiimkite webhook signing secret (`whsec_...`) ir įrašykite į `STRIPE_WEBHOOK_SECRET`.
- **Produkcijoje (Vercel):** Stripe Dashboard → Webhooks → Add endpoint, URL `https://www.promptanatomy.app/api/stripe-webhook`, event `checkout.session.completed`. Checkout: `api/create-checkout-session.js`. Būtina `STRIPE_WEBHOOK_SECRET` (Vercel env). Lokaliai galima `ALLOW_WEBHOOK_WITHOUT_SECRET=1` (tik dev).

## Aplinkos kintamieji

### Backend (`backend/.env`)

| Kintamasis | Aprašymas |
|------------|-----------|
| `STRIPE_SECRET_KEY` | Stripe secret key (test arba live) |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret (`whsec_...`) |
| `STRIPE_PRICE_ID_PLAN_1`, `_2` | Phase 1 Price ID (39 / 99 EUR). `_3` / `_4` (149 / 199) – Phase 2 optional; žr. `backend/.env.example` |
| `FRONTEND_ORIGIN` | Frontend URL be `/` (pvz. `http://localhost:5173` arba `https://www.promptanatomy.app`) |
| `MAX_TOKENS_PER_REQUEST` | (Optional) Maks. tokenai per užklausą `/api/validate-token-limit`; default 4096. |
| `ALLOW_WEBHOOK_WITHOUT_SECRET` | (Optional) Jei `1` – webhook priimamas be secret (tik development). Produkcijoje nenaudoti. |
| `SUPABASE_URL` | (Optional) Supabase projekto URL – prieigos tikrinimui ir webhook upsert į `user_access`. |
| `SUPABASE_SERVICE_ROLE_KEY` | (Optional) Supabase service role key – backend naudoja tik serverio pusėje. |
| `ACCESS_TOKEN_SECRET` | (Optional) Bendras secret su mokymų app – magic-link redirect (`GET /api/success-redirect`). Sugeneruoti: `openssl rand -base64 32`. |
| `TRAINING_REDIRECT_BASE` | (Optional) Base URL į mokymų app (default `https://www.promptanatomy.app/anatomy`). |
| `ACCESS_TOKEN_EXPIRY_DAYS` | (Optional) Kiek dienų galioja magic-link (default 30). |
| `SENTRY_DSN` | (Optional) Sentry DSN Vercel `api/*` klaidoms (`[B.4]`). Tuščias = no-op. Tik Vercel Dashboard — ne commitinti. |

### Frontend (`frontend/.env`)

| Kintamasis | Aprašymas |
|------------|-----------|
| `VITE_API_URL` | Backend / API base URL. Lokaliai default `http://localhost:8000`. Produkcijoje (Vercel) jei nenustatyta – naudojamas `window.location.origin`, t. y. kvietimai eina į tą patį domeną (`/api/access`, `/api/stripe-webhook`). |
| `VITE_GLOSSARY_URL` | (Optional) Training app žodyno nuoroda; jei nustatyta, meniu „Repo“ atidaro šią nuorodą naujame skirtuke |
| `VITE_X_PIXEL_ID` | (Optional) X (Twitter) conversion tracking pixel ID; jei nustatyta, base kodas įkeliamas visuose puslapiuose (Events Manager → Website). |
| `VITE_POSTHOG_KEY` | (Optional) PostHog Project API Key – produktinė analitika ir funnel’ai; jei nenurodyta, PostHog neįjungiamas. |
| `VITE_POSTHOG_HOST` | (Optional) PostHog ingest URL; default `https://us.i.posthog.com`. EU projektams: `https://eu.i.posthog.com`. |

## Daugiakalbis režimas (LT/EN)

Frontende įdiegtas LT/EN perjungimas (Navbar). Stabilūs public URL: **`/` ir `/en` – EN**, **`/lt` – LT**. `privacy` ir `terms` šiuo metu laikomi **EN-only canonical** puslapiais. Vartotojo pasirinkimas išsaugomas į `localStorage`, bet SEO signalai (`document.lang`, `canonical`, `hreflang`, `og:*`, `twitter:*`) valdomi pagal route per `frontend/src/components/SeoHead.jsx`, kad URL liktų nuoseklūs. Vertimai – `frontend/src/i18n/translations/lt.json`, `en.json`; `useLocale()` per `frontend/src/i18n/LocaleContext.jsx` valdo locale state ir `t('key')`.

## Backend testai

```bash
cd backend
pip install -r requirements.txt
python -m pytest tests/ -v
```
(Jei naudojate venv, pirmiausia: `python -m venv .venv` ir aktyvuokite jį.)

**GitHub:** `push` ir pull request į `main` paleidžia [`.github/workflows/ci.yml`](.github/workflows/ci.yml) (job **Golden Legacy**): `frontend` build, `apps/prompt-anatomy` build su tomis pačiomis `VITE_*` reikšmėmis kaip [vercel.json](vercel.json), `backend` `pytest`. Pilnas regresijos aprašas: [docs/golden-legacy-standard.md](docs/golden-legacy-standard.md).

## Priklausomybių saugumo auditą

Prieš release arba periodiškai paleiskite auditą, kad patikrintumėte žinomas pažeidžiamumų duomenų bazėse:

- **Backend:** `pip install pip-audit` tada `pip-audit` (backend venv aktyvuotas).
- **Frontend:** `cd frontend && npm audit` (galima `npm audit --production` tik production dependencies; `npm audit fix` – ne kritiniams atnaujinimams).

Iš repo šaknies: `npm run audit:frontend`, `npm run audit:backend` (jei įdiegta `pip-audit`).

Daugiau saugumo praktikų: [docs/security.md](docs/security.md).

## Build ir preview

```bash
# Frontend
cd frontend && npm run build && npm run preview

# Backend – produkcijoje naudokite, pvz.:
# uvicorn main:app --host 0.0.0.0 --port 8000
```

## Dokumentacija

- **Dokumentų indeksas** (visi dokumentai, žmonėms ir agentams): [docs/INDEX.md](docs/INDEX.md)
- Produkto turinio aprašas: [README_SOT.md](README_SOT.md)
- Vėlesni darbai ir patikslinimai: [TODO.md](TODO.md)
