# Business Invoicing Interac UI Handoff

This is an addendum to `business-invoicing-ui-handoff.md`. It covers what changed now that business Interac payments are supported for invoices.

## What Changed

- CAD Interac is no longer always "coming soon".
- A business can offer Interac on invoices when it has:
  - an active CAD business wallet
  - an approved business Interac email
- Invoice payment options now support:
  - `bank_transfer`
  - `card`
  - `interac`
- Public invoice payments now use one intent endpoint and one confirmation endpoint.

## Business Invoice Builder

Use:

```http
GET /v1/business/:business_id/invoices/payment-options
```

The response returns eligible wallets and methods.

NGN wallet:

```json
{
  "account_id": "ngn-wallet-id",
  "currency": "NGN",
  "methods": ["bank_transfer", "card"]
}
```

CAD wallet with approved Interac email:

```json
{
  "account_id": "cad-wallet-id",
  "currency": "CAD",
  "methods": ["interac"],
  "interac_email": "payments@business.ca",
  "interac_email_status": "approved"
}
```

CAD wallet without approved Interac email:

```json
{
  "account_id": "cad-wallet-id",
  "currency": "CAD",
  "methods": [],
  "interac_email": null,
  "interac_email_status": "processing"
}
```

UI guidance:

- Show Interac under CAD wallets only when `methods` includes `interac`.
- If `interac_email_status` is `pending_verification`, `processing`, or `rejected`, show setup/status messaging instead of a selectable payment option.
- Invoice create/update can send:

```json
{
  "payment_options": [
    { "account_id": "cad-wallet-id", "method": "interac" }
  ]
}
```

## Public Payment Page

Use:

```http
GET /v1/invoice-payment/:token
```

The response includes invoice-selected `payment_options`. Interac options include:

```json
{
  "payment_option_id": "option-id",
  "method": "interac",
  "invoice_currency": "CAD",
  "settlement_currency": "CAD",
  "account_id": "cad-wallet-id",
  "bank_details": null,
  "interac_details": {
    "account_id": "cad-wallet-id",
    "currency": "CAD",
    "email": "payments@business.ca"
  }
}
```

UI guidance:

- Render methods from the API; do not hardcode them.
- Interac should show the destination email, not bank account details.
- Show the payment reference prominently and tell the payer to include it in the Interac memo/message.

## Unified Payment Intent

Use one endpoint for all payment methods:

```http
POST /v1/invoice-payment/:token/payment-intent
```

Manual rail body:

```json
{
  "payment_option_id": "interac-or-bank-option-id"
}
```

Card body:

```json
{
  "payment_option_id": "card-option-id",
  "card": {
    "card_holder_name": "Jane Doe",
    "card_number": "4111111111111111",
    "expiry": "12/29",
    "cvc": "123"
  }
}
```

Interac intent response includes:

```json
{
  "payment_id": "payment-id",
  "payment_option_id": "option-id",
  "method": "interac",
  "payment_reference": "RPI-INV2026000001-INTERAC",
  "status": "pending",
  "invoice_amount": { "amount": "100.00", "currency": "CAD" },
  "settlement_amount": { "amount": "100.00", "currency": "CAD" },
  "exchange_rate": "1",
  "rate_display": "1 CAD = 1 CAD",
  "quote_expires_at": "2026-07-22T12:15:00.000Z",
  "interac_details": {
    "email": "payments@business.ca"
  }
}
```

For cross-currency Interac payments, show both invoice amount and CAD settlement amount, plus the FX rate and quote expiry.

## Manual Payment Confirmation

Use:

```http
POST /v1/invoice-payment/:token/payment-confirmation
```

Body:

```json
{
  "payment_id": "payment-id"
}
```

This supports `bank_transfer` and `interac`.

It does not mark the invoice as paid. It moves the payment to `pending_confirmation` so the business can review it or the webhook can settle it when an exact reference match arrives.

Do not call this for card payments. Card payments settle through provider webhook.

## Receipt Upload And Review

Receipt upload works for Interac the same way it works for bank transfer:

```http
POST /v1/invoice-payment/:token/payments/:payment_id/receipt/presigned-url
POST /v1/invoice-payment/:token/payments/:payment_id/receipt
```

Business review endpoints are unchanged:

```http
POST /v1/business/:business_id/invoices/:invoice_id/payments/:payment_id/approve
POST /v1/business/:business_id/invoices/:invoice_id/payments/:payment_id/reject
```

UI guidance:

- Show Interac payments in the same pending-confirmation queue as bank transfers.
- Label the rail as Interac e-Transfer.
- Show receipt, payment reference, Interac email, settlement amount, FX quote, and quote-expired flag.
- Rejection should let the payer upload another receipt.

## Important Status Meaning

- `pending`: payment instructions/intent created.
- `pending_confirmation`: payer says they paid or uploaded receipt; invoice is not paid yet.
- `settled`: payment has been matched/approved; invoice can become paid.

For Interac, the strongest UX copy is "Submitted for confirmation", not "Paid".
