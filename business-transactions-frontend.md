# Business Transactions — Frontend Handoff

Base URL: `/v1/business/:business_id`

Businesses can now list, filter, and inspect their own transactions — the same data
consumers see at `/v1/transactions`, scoped to the business instead of a user. A
per-wallet "last 10" endpoint was also added alongside the existing wallet routes.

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
  "message": "Please check the highlighted fields and try again.",
  "errors": {
    "limit": "limit must be a positive integer."
  }
}
```

## Authentication

Use the **business** access token from `POST /v1/business/auth/login`:

```
Authorization: Bearer <business_access_token>
```

`:business_id` comes from the path, not the token — send the id of the business the
user is currently acting for.

### Guard order and what each failure means

| Status | Meaning | What to show |
|---|---|---|
| `401` | Missing/invalid/expired token | Send to login |
| `403` "Email is not verified." | Account email unverified | Prompt to verify email — **only on the endpoints below marked with a KYB gate** |
| `403` "Business KYB is not yet approved." | Internal KYB pending | Send to KYB flow — **only on the endpoints below marked with a KYB gate** |
| `404` "Business not found." | Account holds no role on this `business_id` | Business switcher is out of sync — refetch memberships |

The **`GET /wallets/:account_id/transactions`** endpoint (documented last, below) is the
one exception — it has no email-verified/KYB gate, matching the rest of the wallet
listing routes (`GET /wallets`, `GET /wallets/:account_id`). You can call it as soon as
a business has a wallet, even before KYB completes.

---

## `GET /transactions`

List, paginated and filterable. Requires KYB approval (email-verified + KYB gates apply).

**Query params** (all optional):

| Param | Values | Notes |
|---|---|---|
| `page` | positive integer | default `1` |
| `limit` | positive integer | default `20`, capped at `50` |
| `status` | `pending` \| `completed` \| `failed` | |
| `type` | `deposit` \| `withdrawal` \| `swap` | `swap` matches both `swap_debit` and `swap_credit` rows |
| `currency` | `CAD` \| `USD` \| `NGN` \| `EUR` \| `GBP` | case-insensitive, normalized to uppercase |
| `start_date`, `end_date` | ISO date | must be provided together; `end_date >= start_date` |

```
GET /v1/business/BIZ123/transactions?page=1&limit=20&type=withdrawal&currency=NGN
```

**200**
```json
{
  "status": "success",
  "message": "Your transactions have been loaded.",
  "data": {
    "results": [
      {
        "transaction_id": "8f2c9e10-...",
        "type": "withdrawal",
        "amount": "50000.00",
        "total_fees": "250.00",
        "net_amount": "49750.00",
        "currency": "NGN",
        "status": "completed",
        "description": null,
        "swap_id": null,
        "payout_type": "external",
        "payout_method": "bank_transfer",
        "recipient": "Acme Supplies Ltd",
        "wallet": {
          "account_id": "5b1a...",
          "currency": "NGN",
          "account_number": "1234567890",
          "bank_name": "Access Bank"
        },
        "created_at": "2026-08-20T14:03:11.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 1,
      "pages": 1
    }
  }
}
```

`payout_type`/`payout_method`/`recipient` are `null` on deposits and swaps — they're
only populated for withdrawal transactions that came from a payout.

**422** (invalid filter) — see the envelope example above.

---

## `GET /transactions/:transaction_id`

Single transaction, same shape as one `results[]` entry above (not wrapped).

```
GET /v1/business/BIZ123/transactions/8f2c9e10-...
```

**200**
```json
{
  "status": "success",
  "message": "Your transaction details are ready.",
  "data": {
    "transaction_id": "8f2c9e10-...",
    "type": "deposit",
    "amount": "100.00",
    "total_fees": "0.00",
    "net_amount": "100.00",
    "currency": "CAD",
    "status": "completed",
    "description": null,
    "swap_id": null,
    "payout_type": null,
    "payout_method": null,
    "recipient": null,
    "wallet": {
      "account_id": "5b1a...",
      "currency": "CAD",
      "account_number": null,
      "bank_name": null
    },
    "created_at": "2026-08-19T09:12:44.000Z"
  }
}
```

**404** "Transaction not found." — either it doesn't exist, or it belongs to a
different business. Don't distinguish the two in the UI.

---

## `GET /transactions/stats`

Monthly aggregates across all of the business's wallets/currencies, most recent
month first.

**Query params:** `currency` (optional, same enum as above).

```
GET /v1/business/BIZ123/transactions/stats?currency=NGN
```

**200**
```json
{
  "status": "success",
  "message": "Your transaction summary is ready.",
  "data": {
    "total": {
      "total_transactions": 12,
      "pending": 1,
      "completed": 10,
      "failed": 1,
      "deposits": 6,
      "withdrawals": 5,
      "swaps": 1,
      "total_deposited": "620000",
      "total_withdrawn": "180000",
      "total_swapped": "50000",
      "total_fees_collected": "3200"
    },
    "by_currency": [
      {
        "month": "2026-08",
        "currency": "NGN",
        "total_transactions": 12,
        "pending": 1,
        "completed": 10,
        "failed": 1,
        "deposits": 6,
        "withdrawals": 5,
        "swaps": 1,
        "total_deposited": "620000",
        "total_withdrawn": "180000",
        "total_swapped": "50000",
        "total_fees_collected": "3200"
      }
    ]
  }
}
```

`total` is `by_currency` summed across every row — use it for an "all time, all
currencies" summary card, and `by_currency` to break it out per month/currency.

---

## `GET /transactions/metadata`

Static filter options for building the type/status/currency dropdowns — identical
across B2C and business, doesn't depend on `:business_id` at all.

```
GET /v1/business/BIZ123/transactions/metadata
```

**200**
```json
{
  "status": "success",
  "message": "Transaction filters loaded successfully.",
  "data": {
    "currencies": [
      { "label": "All Currencies", "value": "all" },
      { "label": "CAD", "value": "CAD" },
      { "label": "USD", "value": "USD" },
      { "label": "NGN", "value": "NGN" },
      { "label": "EUR", "value": "EUR" },
      { "label": "GBP", "value": "GBP" }
    ],
    "statuses": [
      { "label": "All Statuses", "value": "all" },
      { "label": "Pending", "value": "pending" },
      { "label": "Completed", "value": "completed" },
      { "label": "Failed", "value": "failed" }
    ],
    "types": [
      { "label": "All Transactions", "value": "all" },
      { "label": "Deposit", "value": "deposit" },
      { "label": "Withdrawal", "value": "withdrawal" },
      { "label": "Swap", "value": "swap" }
    ]
  }
}
```

`"all"` is a UI-only sentinel — don't send `type=all`/`status=all`/`currency=all` as a
query param; omit the param instead to mean "no filter".

---

## `GET /wallets/:account_id/transactions`

Last 10 transactions for one wallet, most recent first — for a wallet detail screen,
not the main transactions list. **No pagination, no filters, no KYB gate** (only
`401`/`404`). Not rate-limited.

```
GET /v1/business/BIZ123/wallets/5b1a.../transactions
```

**200**
```json
{
  "status": "success",
  "message": "Your transactions have been loaded.",
  "data": [
    {
      "transaction_id": "8f2c9e10-...",
      "type": "deposit",
      "amount": "100.00",
      "total_fees": "0.00",
      "net_amount": "100.00",
      "currency": "CAD",
      "status": "completed",
      "description": null,
      "swap_id": null,
      "payout_type": null,
      "payout_method": null,
      "recipient": null,
      "wallet": {
        "account_id": "5b1a...",
        "currency": "CAD",
        "account_number": null,
        "bank_name": null
      },
      "created_at": "2026-08-19T09:12:44.000Z"
    }
  ]
}
```

Note `data` is a **bare array** here, not `{ results, pagination }` like the main list
endpoint — don't reuse the same response type for both.

**404** "Wallet not found." — nonexistent `account_id`, or it belongs to a different
business.

---

## Quick reference

| Method | Path | KYB gate | Rate limit |
|---|---|---|---|
| GET | `/transactions` | ✅ | 30/min |
| GET | `/transactions/:transaction_id` | ✅ | 30/min |
| GET | `/transactions/stats` | ✅ | 30/min |
| GET | `/transactions/metadata` | ✅ | 30/min |
| GET | `/wallets/:account_id/transactions` | ❌ | none |
