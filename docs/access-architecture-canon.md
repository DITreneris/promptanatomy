# Prieigos architektūra – kanonas

**Vieta dokumente:** vienas sutartas „tiesos“ modelis be atskiro vartotojo login. Kiti sluoksniai – tiltas į mokymų SPA, ne konkuruojanti ilgalaikė autoritetas.

**Susiję:** [payment-best-practices.md](payment-best-practices.md) (plan_value, webhook), [golden-legacy-standard.md](golden-legacy-standard.md) (kontraktai), [memo.md](../memo.md) (HMAC spec), [archive/analysis/memo-integration-security-analysis.md](archive/analysis/memo-integration-security-analysis.md) (istorinė analizė).

---

## 1. Produktinis sprendimas

- **Nėra** atskiros vartotojų paskyros / prisijungimo produkte.
- **Tapatumas:** el. paštas (iš Stripe Checkout arba įvestas LP „patikrink prieigą“).
- **Tikslas:** paprastumas – prijungti pirkėją prie mokymų pagal el. paštą ir serverį patvirtintą prieigą.

---

## 2. Kanonas: kur laikoma „tiesa“ apie mokamą prieigą

| Kas | Rolė |
|-----|------|
| **Supabase lentelė `user_access`** | **Kanoninė** ilgalaikė prieiga: `email` (visada `lower(trim(...))`), `highest_plan` (**0, 3, 6, 9, 12, 15**; **9** / **12** = operator grant; Stripe Phase 1 rašo 3/6), `stripe_customer_id`. |
| **Stripe webhook** | **Vienintelis** kanalas, kuris **įrašo / atnaujina** `user_access` po sėkmingo apmokėjimo (`checkout.session.completed`). Žr. `api/stripe-webhook.js`, backend `handle_checkout_completed`. |
| **Success puslapis** | **Ne** šaltinis tiesos – prieigą DB nekuria; tik UX. |

**Taisyklė:** bet kas, kas rodo „ar šis el. paštas turi planą“ LP ar serverless API pusėje, remiasi **`user_access`**, ne Stripe API ir ne kliento localStorage.

---

## 3. Landing page ir API (skaitymas iš kanono)

- **`GET /api/access?email=`** – grąžina `highest_plan` ir išvestines laukų reikšmes iš `user_access` (`api/access.js` / backend analogas).
- **`GET /api/generate-access-link?email=`** – jei `highest_plan > 0`, generuoja mokymų URL su HMAC parametrais (`api/generate-access-link.js`). Payload `email:access_tier:expires` (email jau trim + lowercase).

---

## 4. Antrinis kelias po checkout (sąmoningas)

- **`GET /api/success-redirect?session_id=`** tier’ą ima iš **Stripe Checkout `session.metadata.plan`** (ir tikrina `payment_status`), **neperklausdamas** `user_access` (`api/success-redirect.js`).
- **Vienkartinis išdavimas (2026-10-09):** pirmas sėkmingas atsakymas įrašo `metadata.magic_link_redeemed=1` ant tos Checkout sesijos ir grąžina mokymų nuorodą. Tas pats `session_id` vėliau → **409**, naujos nuorodos neminta. Prieiga lieka `user_access`; kitą kartą — LP el. paštas → `generate-access-link`.
- **Grąžinimas rankinis (2026-10-09):** `charge.refunded` webhook’o nėra. Patvirtintas grąžinimas Stripe’e nekeičia `highest_plan`; eilutę keičia operatorius. Automatinis revoke nenaudojamas, kad Starter grąžinimas nenuplautų operatoriaus 9/12.
- **Kodėl tai OK operaciškai:** po sėkmingo apmokėjimo webhook’as turėtų jau būti atnaujinęs DB; metadata ir DB sutampa normaliame sraute.
- **Kanonas vis tiek:** ilgalaikė būsena ir LP logika = **`user_access`**. Jei webhook vėluoja ar nepavyksta, teorinis neatitikimas galimas – tai žinoma riba (žr. [TODO.md](../TODO.md) § Later – access architecture).

---

## 5. Mokymų SPA: tiltas (ne antra DB tiesa)

- Vartotojas patenka su query: `access_tier`, `expires`, `token`, ir neprivalomu `email` (HMAC).
- **`GET /api/verify-access`** – serveris patvirtina parašą ir galiojimą. Jei `email` po trim + lowercase ne tuščias, payload `email:access_tier:expires`. Jei nėra arba tuščias, payload `access_tier:expires`. Tier lieka `[3, 6, 9, 12]`.
- Po sėkmės klientas saugo patvirtintą tier (pvz. `localStorage` raktas `verified_access_tier`) – **UX / sesijos patogumui**, ne autoritetas atsiskaitymui ar LP.

**Tai nėra** Supabase Auth JWT ir nėra antras „billing“ šaltinis – tai **perdavimo ir užrakto** mechanizmas atskiroje aplikacijoje (`apps/prompt-anatomy`).

---

## 6. Santrauka vienu sakiniu

**Webhook → `user_access` = kanonas; LP ir „generuok nuorodą“ skaito DB; po checkout redirect dar gali skaityti Stripe metadata; mokymuose HMAC + verify = tiltas.**

---

## 7. Ekosistemos domenų srautas (hub-and-spoke)

- `promptanatomy.app` yra **hub** (checkout, prieiga, konversija).
- `promptanatomy.pro` yra **spoke**, kuris siunčia kvalifikuotą srautą atgal į hub. Buvęs `promptanatomy.cloud` (ir `.info`, `.space`, `.help`, `.ceo`) nuo 2026-12-19 daro 301 į hub `/playbooks/*`; jų repo neturi nei Stripe, nei `/api` funkcijų.
- LP sluoksnyje outbound į šiuos domenus matuojamas per `ecosystem_outbound_click` (placement + locale + page_path), kad būtų galima vertinti kanalų kokybę be spėjimų.
