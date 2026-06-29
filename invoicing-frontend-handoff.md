# Business Invoicing — Frontend Handoff

> **Base URL:** `/v1`  
> **Auth:** All `/business/` routes require `Authorization: Bearer <business_token>` (obtained via business login). Public invoice-payment routes require no auth.

---

## Table of Contents

1. [Concepts](#1-concepts)
2. [Invoice Clients](#2-invoice-clients)
3. [Invoice Payment Options (wallet selector)](#3-invoice-payment-options)
4. [Invoices — Business Dashboard](#4-invoices--business-dashboard)
5. [Public Invoice Payment Flow (client-facing)](#5-public-invoice-payment-flow)
6. [Field Reference](#6-field-reference)
7. [Error Handling](#7-error-handling)

---

## 1. Concepts

### Invoice lifecycle

```
draft → sent → paid
              ↘ void   (can void a sent invoice, not a paid one)
```

- Only `draft` invoices can be edited or deleted.
- Sending transitions `draft → sent` and emails the client a payment link.
- Payment marks the invoice `paid`.
- `display_status` adds `overdue` on top of `sent` when `due_date` is in the past.

### Money format

All monetary values are returned in a `{ minor, amount, currency }` envelope:

```json
{
  "minor": "150000",
  "amount": "1500.00",
  "currency": "NGN"
}
```

`minor` is the raw integer in the smallest unit (kobo for NGN). `amount` is the human-readable decimal string.

### Supported currencies

- **NGN** — bank transfer + card payments supported
- **CAD** — currently internal-only (no Blaaiz VBA); no client payment methods in V1

### Rates (basis points)

`tax_rate_bps` and `discount_rate_bps` are integers in basis points (1% = 100 bps, max 10000). Pass `0` to disable.

---

## 2. Invoice Clients

Base: `/v1/business/:business_id/invoice-clients`

### List clients

```
GET /v1/business/:business_id/invoice-clients
```

Query params: `page` (default 1), `limit` (default 20)

```json
{
  "status": "success",
  "data": {
    "clients": [
      {
        "client_id": "uuid",
        "company_name": "Acme Corp",
        "contact_name": "Jane Doe",
        "email": "jane@acme.com",
        "currency": "NGN",
        "billing_address": "123 Main St",
        "country": "NG",
        "city": "Lagos",
        "state": "Lagos",
        "zip_code": null,
        "created_at": "...",
        "updated_at": "..."
      }
    ],
    "pagination": { "page": 1, "limit": 20, "total": 5 }
  }
}
```

### Get single client

```
GET /v1/business/:business_id/invoice-clients/:client_id
```

### Create client

```
POST /v1/business/:business_id/invoice-clients
```

```json
{
  "company_name": "Acme Corp",      // required
  "email": "jane@acme.com",         // required; deduped by email per business
  "contact_name": "Jane Doe",       // optional
  "currency": "NGN",                // optional preferred currency
  "billing_address": "123 Main St", // optional
  "country": "NG",
  "city": "Lagos",
  "state": "Lagos",
  "zip_code": "100001"
}
```

Returns `201` with the created client. If a client with the same email already exists for this business, it returns the existing one.

### Update client

```
PATCH /v1/business/:business_id/invoice-clients/:client_id
```

All fields optional (patch semantics). Same fields as create.

### Delete client

```
DELETE /v1/business/:business_id/invoice-clients/:client_id
```

Returns `200`. Clients with invoices cannot be deleted (409).

---

## 3. Invoice Payment Options

```
GET /v1/business/:business_id/invoices/payment-options
```

Returns the wallets and accepted payment methods available to use when creating an invoice. Call this **before** the invoice creation form to populate the wallet/method selector.

```json
{
  "status": "success",
  "data": {
    "wallets": [
      {
        "account_id": "uuid",
        "currency": "NGN",
        "account_name": "Acme Corp",
        "account_number": "1234567890",
        "bank_name": "Access Bank",
        "methods": ["bank_transfer", "card"]
      }
    ]
  }
}
```

- Returns an empty `wallets` array if the business has no active NGN wallet yet.
- Currently hard-coded to NGN wallet + `["bank_transfer", "card"]`. More currencies/methods will be added.
- Use `account_id` values here as `payment_options[].account_id` when creating/updating invoices.

---

## 4. Invoices — Business Dashboard

Base: `/v1/business/:business_id/invoices`

### List invoices

```
GET /v1/business/:business_id/invoices
```

Query params:

| Param | Values | Notes |
|---|---|---|
| `status` | `draft`, `sent`, `paid`, `void`, `overdue` | Optional filter |
| `date_from` | `YYYY-MM-DD` | Filter by `created_at >=` |
| `date_to` | `YYYY-MM-DD` | Filter by `created_at <=` |
| `page` | integer | Default 1 |
| `limit` | integer | Default 20 |

```json
{
  "status": "success",
  "data": {
    "invoices": [ /* array of Invoice objects */ ],
    "stats": {
      "total_revenue": {
        "NGN": { "minor": "5000000", "amount": "50000.00", "currency": "NGN" }
      },
      "outstanding": {
        "NGN": { "minor": "1500000", "amount": "15000.00", "currency": "NGN" }
      },
      "overdue_count": 2,
      "paid_invoice_count": 7
    },
    "pagination": { "page": 1, "limit": 20, "total": 9 }
  }
}
```

`total_revenue` and `outstanding` are keyed by currency — only currencies with non-zero totals appear.

### Get invoice

```
GET /v1/business/:business_id/invoices/:invoice_id
```

Returns the full Invoice object (see [Field Reference](#6-field-reference)).

### Create invoice (draft)

```
POST /v1/business/:business_id/invoices
```

```json
{
  "currency": "NGN",                // required: NGN or CAD
  "client_id": "uuid",              // required (use a client from /invoice-clients)

  // OR inline client (auto-creates or reuses by email):
  "client": {
    "company_name": "Acme Corp",
    "email": "jane@acme.com"
  },

  "invoice_number": "INV-001",      // optional; auto-assigned on send if omitted
  "title": "Website redesign",      // optional
  "due_date": "2026-07-31",         // optional on create; REQUIRED before sending
  "notes": "Payment due in 30d",    // optional, max 5000 chars
  "template": "default",            // optional, max 50 chars
  "logo_url": "https://...",        // optional; must be a RollaPay-uploaded URL
  "tax_rate_bps": 750,              // optional, default 0 (750 = 7.5%)
  "discount_rate_bps": 0,           // optional, default 0

  "line_items": [                   // optional on create (can add later via update)
    {
      "description": "Design work",
      "quantity": "1",
      "unit_amount": "150000.00"    // decimal in invoice currency
    }
  ],

  "payment_options": [              // optional; omit to auto-select all active wallets
    { "account_id": "uuid", "method": "bank_transfer" },
    { "account_id": "uuid", "method": "card" }
  ],

  "auto_convert_on_payment": false, // optional, default false
  "auto_convert_target_account_id": "uuid", // required if auto_convert_on_payment is true

  // Business billing identity shown on the invoice (all optional — default from business profile)
  "billing_company_name": "Acme Corp",
  "billing_email": "billing@acme.com",
  "billing_address": "123 Main St",
  "billing_country": "NG",
  "billing_state": "Lagos",
  "billing_city": "Lagos",
  "billing_zip_code": "100001"
}
```

Returns `201` with the created Invoice object.

**Important validation rules:**
- `auto_convert_on_payment: true` requires `auto_convert_target_account_id` (422 if missing).
- `payment_options[].method` must be `"bank_transfer"` or `"card"`.
- `invoice_number` is normalized to uppercase, max 50 chars, allowed chars: `A-Z 0-9 . - _ /`.
- `invoice_number_seq` and `invoice_number_year` are server-assigned — do not send them.

### Update invoice (draft only)

```
PATCH /v1/business/:business_id/invoices/:invoice_id
```

All fields are optional. Only `draft` invoices can be updated (409 otherwise).

Same fields as create. Partial patch — omit any field to leave it unchanged.

**Auto-convert validation applies on update too:** if the effective value of `auto_convert_on_payment` (either from the patch or from the existing record) is `true`, and the effective `auto_convert_target_account_id` is null/empty, a 422 is returned.

Returns `200` with the updated Invoice object.

### Delete invoice (draft only)

```
DELETE /v1/business/:business_id/invoices/:invoice_id
```

Returns `200`. Only works on `draft` status.

### Send invoice

```
POST /v1/business/:business_id/invoices/:invoice_id/send
```

No request body required (idempotent via `Idempotency-Key` header or repeated calls).

**Pre-flight checks the server enforces:**
- Invoice must have at least one enabled payment option.
- Must have at least one line item with `total > 0`.
- `due_date` is required.
- Business must be KYB-verified.

On success:
- Status becomes `sent`.
- Auto-assigns `invoice_number` if not set (`INV-2026-000001` format).
- Emails the client a payment link.
- Queues PDF generation.

Returns `200` with the updated Invoice object, including `payment_link`.

### Void invoice

```
POST /v1/business/:business_id/invoices/:invoice_id/void
```

```json
{
  "reason": "Client cancelled order"  // optional
}
```

- Only works on `sent` invoices (not `paid`, not `draft`).
- Returns `200` with the updated Invoice.

### Get invoice PDF URL

```
POST /v1/business/:business_id/invoices/:invoice_id/pdf
```

Returns a pre-signed S3 URL valid for 1 hour. Generates the PDF on demand if not yet created.

```json
{
  "data": {
    "url": "https://..."
  }
}
```

### Upload invoice logo

Two options — use whichever fits your frontend:

**Option A — direct upload (server handles the file):**

```
POST /v1/business/:business_id/invoices/logo
Content-Type: multipart/form-data
```

Field name: `logo`. Allowed: `jpg`, `jpeg`, `png`, `webp`. Max 2 MB, resized to 600×600.

```json
{
  "data": {
    "url": "https://cdn.rollapay.com/invoices/logos/..."
  }
}
```

**Option B — presigned URL (browser uploads directly to R2):**

```
POST /v1/business/:business_id/invoices/logo/upload-url
```

```json
{ "content_type": "image/png" }   // image/jpeg, image/png, or image/webp
```

```json
{
  "data": {
    "upload_url": "https://r2.cloudflare.com/...?X-Amz-Signature=...",
    "public_url": "https://cdn.rollapay.com/invoices/logos/..."
  }
}
```

1. PUT the image binary directly to `upload_url` with `Content-Type` set to the same value.
2. Use `public_url` as `logo_url` in create/update.

The presigned URL expires in 15 minutes.

Use the returned `url` (Option A) or `public_url` (Option B) as `logo_url` in create/update.

### Preview invoice totals (no DB write)

```
POST /v1/business/:business_id/invoices/totals
```

```json
{
  "currency": "NGN",
  "tax_rate_bps": 750,
  "discount_rate_bps": 0,
  "line_items": [
    { "description": "Design", "quantity": "2", "unit_amount": "75000.00" }
  ]
}
```

Returns computed totals without creating anything — use for live preview in the invoice builder:

```json
{
  "data": {
    "subtotal_minor": "15000000",
    "discount_minor": "0",
    "tax_minor": "1125000",
    "total_minor": "16125000",
    "lines": [...]
  }
}
```

### Approve payment (admin/super_admin only)

```
POST /v1/business/:business_id/invoices/:invoice_id/payments/:payment_id/approve
```

```json
{
  "note": "Confirmed via bank statement",   // optional
  "transaction_id": "uuid"                  // optional: link to a matching deposit transaction
}
```

Returns `200` with the updated payment object.

### Reject payment (admin/super_admin only)

```
POST /v1/business/:business_id/invoices/:invoice_id/payments/:payment_id/reject
```

```json
{
  "note": "Amount does not match"  // optional
}
```

---

## 5. Public Invoice Payment Flow

These routes are **unauthenticated** — for the client-facing payment page. The `:token` comes from the `payment_link` field on the invoice (format: `<businessUrl>/invoice-payment/<token>`).

### Get public invoice

```
GET /v1/invoice-payment/:token
```

```json
{
  "data": {
    "invoice": {
      "invoice_id": "uuid",
      "invoice_number": "INV-2026-000001",
      "status": "sent",
      "display_status": "sent",
      "currency": "NGN",
      "title": "Website redesign",
      "due_date": "2026-07-31",
      "notes": "...",
      "logo_url": "https://...",
      "subtotal": { "minor": "...", "amount": "...", "currency": "NGN" },
      "discount": { ... },
      "tax": { ... },
      "total": { ... },
      "business": { "business_name": "...", "email": "...", ... },
      "client": { "company_name": "...", "email": "...", ... },
      "line_items": [ ... ],
      "paid_at": null
    },
    "payment_options": [
      {
        "payment_option_id": "uuid",
        "method": "bank_transfer",
        "invoice_currency": "NGN",
        "settlement_currency": "NGN",
        "account_id": "uuid",
        "bank_details": {
          "account_name": "Acme Corp",
          "account_number": "1234567890",
          "bank_name": "Access Bank",
          "bank_code": "044",
          "iban": null,
          "sort_code": null,
          "routing_details": null,
          "bank_address": null,
          "account_reference": null
        }
      },
      {
        "payment_option_id": "uuid",
        "method": "card",
        "invoice_currency": "NGN",
        "settlement_currency": "NGN",
        "account_id": "uuid",
        "bank_details": null
      }
    ]
  }
}
```

- `payment_options` is empty if invoice is `paid`.
- Show bank details from each `bank_transfer` option to the client.

### Bank transfer flow

**Step 1 — get payment intent (quote + reference):**

```
POST /v1/invoice-payment/:token/payment-options/:payment_option_id/bank-transfer-intent
```

No body needed.

```json
{
  "data": {
    "payment_id": "uuid",
    "payment_reference": "RPI-INV2026000001",
    "status": "pending",
    "invoice_amount": { "minor": "...", "amount": "150000.00", "currency": "NGN" },
    "settlement_amount": { "minor": "...", "amount": "150000.00", "currency": "NGN" },
    "exchange_rate": "1",
    "rate_display": "1 NGN = 1 NGN",
    "quote_expires_at": "2026-07-01T12:15:00.000Z",
    "quote_expired_at_submission": false,
    "bank_details": { ... }
  }
}
```

Display `payment_reference` to the client — they must include it in the bank transfer narration. Show `quote_expires_at` as a countdown (15 min window).

**Step 2 — client confirms they've transferred:**

```
POST /v1/invoice-payment/:token/payment-options/:payment_option_id/confirm-bank-transfer
```

No body. Call this after the client says they've completed the bank transfer. Sets status to `pending_confirmation`.

```json
{
  "data": {
    "payment_id": "uuid",
    "payment_reference": "RPI-INV2026000001",
    "status": "pending_confirmation",
    "invoice_amount": { ... },
    "settlement_amount": { ... },
    "quote_expired_at_submission": false,
    "bank_details": { ... }
  }
}
```

**Optional — upload receipt:**

```
POST /v1/invoice-payment/:token/payments/:payment_id/receipt/presigned-url
```

```json
{ "filename": "receipt.jpg" }
```

```json
{
  "data": {
    "url": "https://... (S3 presigned PUT URL)",
    "file_key": "invoice-payment-receipts/..."
  }
}
```

Upload the file directly to `url` (PUT request), then register:

```
POST /v1/invoice-payment/:token/payments/:payment_id/receipt
```

```json
{
  "file_key": "invoice-payment-receipts/...",
  "filename": "receipt.jpg",
  "content_type": "image/jpeg"
}
```

### Card payment flow

```
POST /v1/invoice-payment/:token/payment-options/:payment_option_id/card-intent
```

```json
{
  "card_holder_name": "Jane Doe",
  "card_number": "4111111111111111",
  "expiry": "12/27",
  "cvc": "123"
}
```

```json
{
  "data": {
    "payment_id": "uuid",
    "status": "pending",
    "checkout_url": "https://checkout.blaaiz.com/...",
    "invoice_amount": { ... },
    "settlement_amount": { ... },
    "exchange_rate": "1",
    "rate_display": "1 NGN = 1 NGN",
    "quote_expires_at": "..."
  }
}
```

Redirect the client to `checkout_url` to complete card payment on Blaaiz's hosted page.

---

## 6. Field Reference

### Invoice object

| Field | Type | Notes |
|---|---|---|
| `invoice_id` | UUID | |
| `business_id` | UUID | |
| `client_id` | UUID | |
| `invoice_number` | string\|null | Assigned on send if omitted (format: `INV-YYYY-NNNNNN`) |
| `status` | `draft`\|`sent`\|`paid`\|`void` | |
| `display_status` | `draft`\|`sent`\|`paid`\|`void`\|`overdue` | Use this for UI badges |
| `currency` | string | `NGN`, `CAD` |
| `title` | string\|null | |
| `due_date` | `YYYY-MM-DD`\|null | Required before send |
| `reminder_preset` | string\|null | e.g. `"default"`, `"none"` |
| `notes` | string\|null | |
| `template` | string\|null | |
| `logo_url` | string\|null | RollaPay CDN URL |
| `tax_rate_bps` | integer | 0–10000 |
| `discount_rate_bps` | integer | 0–10000 |
| `subtotal` | money object | |
| `discount` | money object | |
| `tax` | money object | |
| `total` | money object | |
| `auto_convert_on_payment` | boolean | |
| `auto_convert_target_account_id` | UUID\|null | |
| `billing_info` | object | Business identity on the invoice; see below |
| `payment_link` | string\|null | Full URL; only present after send |
| `pdf_key` | string\|null | Internal key; use `/pdf` endpoint instead |
| `pdf_generated_at` | ISO datetime\|null | |
| `sent_at` | ISO datetime\|null | |
| `paid_at` | ISO datetime\|null | |
| `voided_at` | ISO datetime\|null | |
| `void_reason` | string\|null | |
| `client` | object | See Client object |
| `line_items` | array | Sorted by `sort_order` |
| `payment_options` | array | See PaymentOption object |
| `payments` | array | See Payment object |
| `created_at` | ISO datetime | |
| `updated_at` | ISO datetime | |

### billing_info object

Present on every invoice (including the public payment page view). Defaults to the business's registered profile at create time; can be overridden per-invoice.

| Field | Type | Notes |
|---|---|---|
| `company_name` | string\|null | Defaults to `business_name` |
| `email` | string\|null | Defaults to business email |
| `address` | string\|null | Street address |
| `country` | string\|null | 2-letter ISO country code |
| `state` | string\|null | |
| `city` | string\|null | |
| `zip_code` | string\|null | |

### Line item object

| Field | Type | Notes |
|---|---|---|
| `line_item_id` | UUID | |
| `description` | string | |
| `quantity` | string | Decimal string |
| `unit_amount` | money object | |
| `tax_rate_bps` | integer | Per-line tax override |
| `subtotal` | money object | qty × unit_amount |
| `discount` | money object | Allocated from invoice discount |
| `tax` | money object | |
| `total` | money object | subtotal − discount + tax |
| `sort_order` | integer | Display order |

### Payment object

| Field | Type | Notes |
|---|---|---|
| `payment_id` | UUID | |
| `method` | `bank_transfer`\|`card` | |
| `status` | `pending`\|`pending_confirmation`\|`settled`\|`rejected` | |
| `invoice_amount` | money object | |
| `settlement_amount` | money object | May differ from invoice amount if FX |
| `exchange_rate` | string | |
| `rate_display` | string | Human-readable e.g. `"1 NGN = 1 NGN"` |
| `quote_expires_at` | ISO datetime\|null | 15 min from intent creation |
| `quote_expired_at_submission` | boolean | True if client submitted after quote expired |
| `payment_reference` | string | Client uses this as bank transfer narration |
| `auto_convert_status` | string\|null | `completed`, `not_required`, `pending_transaction_link`, etc. |
| `reviewed_by` | UUID\|null | |
| `reviewed_at` | ISO datetime\|null | |
| `review_note` | string\|null | |
| `settled_at` | ISO datetime\|null | |

---

## 7. Error Handling

All errors follow:

```json
{
  "status": "error",
  "message": "Human-readable error message.",
  "code": 422
}
```

Validation errors may include an `errors` object with field-level detail.

| HTTP Code | Meaning |
|---|---|
| 401 | Missing or invalid token |
| 403 | Insufficient role or KYB not approved |
| 404 | Resource not found |
| 409 | Conflict (wrong status, duplicate invoice number, already paid, etc.) |
| 422 | Validation error (missing required field, bad format, business rule violation) |

**Common 409 cases:**
- Editing/deleting a non-draft invoice → "Only draft invoices can be edited."
- Sending an invoice that's not draft → idempotent, returns current state.
- Voiding a paid invoice → "Paid invoices cannot be voided in V1."
- `invoice_number` collision → "Invoice number already exists for this business."
