m# Business Payouts & Swaps — Frontend Handoff

Base URL: `/v1/business/:business_id`

Businesses can now move money out (payouts) and convert between their own wallets (swaps).
These endpoints reuse the same backend logic as the consumer app, so the request/response
shapes are **identical to `/v1/payouts` and `/v1/swaps`** — only the URL prefix and the
auth token differ.

---

## Response Envelope

**Success**
```json
{
  "status": "success",
  "message": "Human-readable message.",
  "data": { }
}
```

Some endpoints (cancel, confirm) return no `data` key at all — don't assume it's present.

**Error**
```json
{
  "status": "error",
  "message": "Human-readable message."
}
```

**Validation error (422)**
```json
{
  "status": "error",
  "message": "Validation failed.",
  "errors": {
    "account_number": "account_number is required for NGN payouts."
  }
}
```

Render `errors` field-by-field; render `message` on its own for non-422 errors.

---

## Authentication

Use the **business** access token from `POST /v1/business/auth/login`:

```
Authorization: Bearer <business_access_token>
```

The consumer token will **not** work here (and vice versa) — they're separate token domains.

`:business_id` comes from the path, not the token. A single account can belong to several
businesses, so always send the id of the business the user is currently acting for.

### Guard order and what each failure means

| Status | Meaning | What to show |
|---|---|---|
| `401` | Missing/invalid/expired token | Send to login |
| `403` "Email is not verified." | Account email unverified | Prompt to verify email |
| `404` "Business not found." | Account holds no role on this `business_id` | Business switcher is out of sync — refetch memberships |
| `403` "Business KYB is not yet approved." | Internal KYB pending | Send to KYB flow |
| `403` "...still being set up..." | Provider (Blaaiz) verification pending | Show "setting up, try again shortly" — this resolves on its own |

Note `404` for a business the user can't access — not `403`. Don't leak existence.

**Which routes are gated by provider verification:** everything that moves money
(`POST /payouts`, `/confirm`, `/resend-otp`, `/cancel`, and all of `/swaps`). Preview and
read-only routes (`/payouts/breakdown`, `/lookup-user`, `/beneficiaries`) work as soon as
KYB is approved, so you can build the form before provider setup completes.

---

## The two-step money-movement flow

Both payouts and swaps are **initiate → confirm**. Nothing moves until confirm succeeds.

```
POST .../payouts          →  { confirm_token, two_fa_method, expires_at, ... }
                             (an OTP email is sent)
POST .../payouts/confirm  →  queued for processing
```

1. **Initiate** returns a `confirm_token` and `expires_at` (5 minutes). No funds have moved.
2. An OTP is emailed to **the logged-in operator's own account email** — not the business's
   shared inbox. Tell the user to check their personal work inbox.
3. **Confirm** with `confirm_token` + the 6-digit `code`.
4. On success the job is queued. The wallet balance updates **asynchronously** — poll the
   wallet endpoint or refetch on screen focus rather than assuming it's immediate.

`two_fa_method` is always `"email"` for businesses (business accounts have no authenticator
app). Read the field rather than hardcoding it — the consumer app can return `"app"`.

### Only the initiator can complete a challenge

If Admin A initiates a payout, **Admin B cannot confirm, resend, or cancel it** — they get
`401`, the same as an entirely invalid token. This is deliberate. Don't build UI implying a
colleague can finish someone else's in-flight payout.

### Attempt and resend limits

- **3 wrong codes** → the payout is expired server-side. Response is `401`, not `422`. The
  user must start over. After a `401` on confirm, drop the token and return to the form.
- **3 resends max**, with a **60-second cooldown**. Exceeding either returns `429`; the
  cooldown message includes the seconds remaining. Disable the resend button for 60s.

---

## Payouts

### `GET /payouts/breakdown`

Fee preview. Call on amount change (debounced) to show fees before the user commits.
Does not require provider verification.

**Query:** `currency` (NGN|CAD|GBP), `payout_type` (internal|external), and exactly one of
`amount` or `amount_to`. Optional `to_currency` for cross-currency internal transfers.

```
GET /v1/business/BIZ123/payouts/breakdown?currency=NGN&payout_type=external&amount=50000
```

**200**
```json
{
  "status": "success",
  "message": "Payout breakdown retrieved.",
  "data": {
    "currency": "NGN",
    "payout_type": "external",
    "amount": 50000,
    "fee_amount": 250,
    "total_debit": 50250,
    "recipient_gets": 50000,
    "insufficient_funds": false,
    "limit_exceeded": false,
    "limits": {
      "min_transaction_amount": 100,
      "max_transaction_amount": 5000000,
      "daily_remaining": 1950000,
      "weekly_remaining": 4950000,
      "monthly_remaining": 19950000
    }
  }
}
```

Key points:
- **The fee is added on top.** `total_debit = amount + fee_amount`; the recipient receives
  the full `amount`. Show "You send X, total debit Y."
- `limits` is `null` when the business has no wallet in that currency, and
  `insufficient_funds` is then `true`. Guard against a null `limits` object.
- `insufficient_funds` and `limit_exceeded` are advisory — disable submit on either, but the
  server re-checks at initiate *and* confirm, so still handle a `422` at both steps.
- A `0` limit means "no limit configured", not "blocked".

### `GET /payouts/lookup-user`

Resolve an internal recipient before sending. Does not require provider verification.

```
GET /v1/business/BIZ123/payouts/lookup-user?recipient=jane@example.com&currency=NGN
```

`recipient` accepts an **email or a Rolla tag**.

**200**
```json
{ "status": "success", "message": "User found.", "data": { "name": "janedoe" } }
```

**404** — `"Recipient is not available for this currency."` Covers both "no such user" and
"user exists but has no active wallet in that currency". Show one message; don't try to
distinguish them.

> Businesses can currently only send internal payouts **to consumer users**, not to other
> businesses. A business email will not resolve here.

### `POST /payouts` — initiate

Required for every request: `payout_type`, `currency`, and `amount`.
Optional: `description`, `save_as_beneficiary` (boolean).

**Internal (business → Rolla user)**
```json
{
  "payout_type": "internal",
  "currency": "NGN",
  "amount": 50000,
  "recipient": "jane@example.com",
  "description": "October retainer"
}
```

**External NGN — bank transfer**
```json
{
  "payout_type": "external",
  "currency": "NGN",
  "amount": 50000,
  "bank_id": "bank-001",
  "account_number": "1234567890",
  "save_as_beneficiary": true
}
```

**External CAD — Interac**
```json
{
  "payout_type": "external",
  "currency": "CAD",
  "amount": 250,
  "email": "supplier@example.com",
  "first_name": "Jane",
  "last_name": "Smith"
}
```

**External GBP — bank transfer**
```json
{
  "payout_type": "external",
  "currency": "GBP",
  "amount": 400,
  "account_number": "12345678",
  "account_name": "Acme Ltd",
  "sort_code": "04-00-04",
  "country": "GB",
  "street": "1 Test Street",
  "city": "London",
  "zip_code": "EC1A 1BB"
}
```

**Required fields by currency (external only)** — build the form off this table:

| Currency | Rail | Required |
|---|---|---|
| NGN | bank transfer | `bank_id`, `account_number` |
| CAD | Interac | `email`, `first_name`, `last_name` |
| GBP | bank transfer | `account_number`, `account_name`, `sort_code`, `country`, `street`, `city`, `zip_code` |

**200**
```json
{
  "status": "success",
  "message": "Payout initiated. Please confirm with your authentication code.",
  "data": {
    "confirm_token": "a1b2c3…64chars",
    "two_fa_method": "email",
    "expires_at": "2026-07-31T12:35:00.000Z",
    "amount": 50000,
    "currency": "NGN",
    "payout_type": "external",
    "fee_amount": 250,
    "total_debit": 50250,
    "recipient_gets": 50000,
    "account_name": "ACME LIMITED"
  }
}
```

- `account_name` appears for **external NGN only** — it's resolved from the bank and is your
  confirmation screen's "sending to" name. Show it before the user enters the OTP.
- For cross-currency internal transfers you also get `to_currency`, `exchange_rate`, and
  `rate_display` (a pre-formatted string like `"1 CAD = 1057 NGN"` — display it as-is).

**Errors:** `404` no active wallet in that currency · `422` insufficient balance or limit
exceeded · `403` provider setup incomplete.

### `POST /payouts/confirm`

```json
{ "confirm_token": "a1b2c3…", "code": "123456" }
```

**200** — `"Payout confirmed and is being processed."` (no `data`)

**Errors:** `422` wrong code (retry allowed) · `401` token expired/invalid, or **3 failed
attempts** (start over) · `409` already processed · `422` "The exchange rate has changed"
on cross-currency drift >1% — re-run breakdown and restart.

### `POST /payouts/resend-otp`

```json
{ "confirm_token": "a1b2c3…" }
```

**200** — `"A new OTP has been sent to your email."` · **429** cooldown/max resends.

### `DELETE /payouts/cancel`

```json
{ "confirm_token": "a1b2c3…" }
```

**200** — `"Payout cancelled."` · **409** if already confirmed (too late to cancel).

### `GET /payouts/beneficiaries`

Optional filters: `currency`, `transfer_method` (`internal`|`bank_transfer`|`interac`).

**200**
```json
{
  "status": "success",
  "message": "Beneficiaries retrieved.",
  "data": [
    {
      "beneficiary_id": "9f8e…",
      "type": "bank_transfer",
      "currency": "NGN",
      "name": "ACME LIMITED",
      "bank_id": "bank-001",
      "bank_name": "Access Bank",
      "account_number": "1234567890",
      "account_name": "ACME LIMITED",
      "created_at": "2026-07-20T09:12:00.000Z"
    }
  ]
}
```

The shape **varies by `type`** — switch on it:
- `internal` → nested `recipient: { name, email, rolla_tag }`
- `bank_transfer` → `bank_id`, `bank_name`, `account_number`, `account_name`
- `interac` → `email`, `first_name`, `last_name`

Beneficiaries are per-business and never shared with personal accounts.

### `DELETE /payouts/beneficiaries/:beneficiary_id`

**200** — `"Beneficiary removed."` (`data` is `null`) · **404** if not owned by this business.

---

## Swaps

Converts between two wallets **the business already owns**. Both must exist and be active,
or you get `404`. Businesses today can hold NGN and CAD (CAD is created automatically on KYB
approval), so a swap needs both present.

Every swap route requires provider verification — including `/breakdown`, unlike payouts.

### `GET /swaps/breakdown`

```
GET /v1/business/BIZ123/swaps/breakdown?from_currency=CAD&to_currency=NGN&amount=100
```

Send exactly one of `amount` (I want to spend this) or `amount_to` (I want to receive this).

**200**
```json
{
  "status": "success",
  "message": "Swap breakdown retrieved.",
  "data": {
    "from_currency": "CAD",
    "to_currency": "NGN",
    "from_amount": 100,
    "rate": 1057,
    "rate_display": "1 CAD = 1057 NGN",
    "is_inverse": false,
    "total_fees": 5,
    "amount_received": 100415,
    "insufficient_funds": false
  }
}
```

Display `rate_display` verbatim — it's already formatted for the direction. `is_inverse`
tells you the raw `rate` is expressed as "X from = 1 to"; you shouldn't need it if you use
`rate_display`.

### `POST /swaps` — initiate

```json
{ "from_currency": "CAD", "to_currency": "NGN", "amount": 100 }
```

**200**
```json
{
  "status": "success",
  "message": "Swap initiated. Please confirm with your authentication code.",
  "data": {
    "confirm_token": "a1b2c3…",
    "two_fa_method": "email",
    "expires_at": "2026-07-31T12:35:00.000Z",
    "from_currency": "CAD",
    "to_currency": "NGN",
    "from_amount": 100,
    "rate": 1057,
    "is_inverse": false,
    "fee": 5,
    "amount_received": 100415
  }
}
```

**Errors:** `404` `"You do not have an active CAD wallet."` (name tells you which one is
missing) · `422` insufficient balance.

### `POST /swaps/confirm` · `POST /swaps/resend-otp` · `DELETE /swaps/cancel`

Identical bodies and semantics to the payout equivalents. Swap confirm is slightly stricter
about balance than payouts: a concurrent in-flight swap can cause a `422` at confirm even
though initiate succeeded. Surface the message and let the user retry.

---

## Implementation checklist

- [ ] Use the business token; the consumer token returns `401`
- [ ] Include `:business_id` in every URL from the active business context
- [ ] Debounce `/breakdown` on amount change; show fee + total debit before submit
- [ ] Build the external payout form from the per-currency required-fields table
- [ ] Show `account_name` (external NGN) on the confirmation screen before OTP entry
- [ ] Tell users the OTP goes to **their own** account email, not the business inbox
- [ ] Store `confirm_token` in memory only; honour `expires_at` with a countdown
- [ ] Disable resend for 60s; hide it after 3 resends
- [ ] Treat `401` on confirm as terminal — clear the token and restart the flow
- [ ] Don't let a different admin resume someone else's pending payout
- [ ] Refetch wallet balances after confirm; processing is asynchronous
- [ ] Switch beneficiary rendering on `type`
