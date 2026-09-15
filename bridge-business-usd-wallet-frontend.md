# Global Business Wallets — Frontend Contract

This is the authoritative frontend contract for business USD, EUR, and GBP receiving wallets.

## Rules

- Blaaiz KYB must already be approved.
- All roles may read verification state; only `super_admin` users can receive hosted links or request wallets.
- The first wallet request starts one hosted KYB flow for USD, EUR, and GBP.
- Never log or send hosted URLs to analytics/error-reporting tools.
- Never render send, withdraw, swap, or internal-transfer actions when `capabilities` is `null`.

## Read verification state

`GET /v1/business/:business_id/wallet-verification`

```json
{
  "status": "success",
  "message": "Global wallet verification status retrieved.",
  "data": {
    "advanced_kyb_status": "approved",
    "advanced_kyb_completed": true,
    "tos_status": "approved",
    "customer_status": "active",
    "can_manage": true,
    "currencies": {
      "USD": { "status": "approved", "can_open": true, "wallet_status": "not_created", "requirements": [] },
      "EUR": { "status": "approved", "can_open": false, "wallet_status": "active", "requirements": [] },
      "GBP": { "status": "under_review", "can_open": false, "wallet_status": "pending", "requirements": [] }
    },
    "action": {
      "type": "none",
      "verification_url": null,
      "terms_url": null
    },
    "last_synced_at": "2026-08-14T12:00:00.000Z"
  }
}
```

`advanced_kyb_completed` answers whether the business has finished the one-time KYB. Currency `status` answers whether that specific wallet rail is approved.

## Request a wallet

`POST /v1/business/:business_id/wallets`

```json
{ "currency": "GBP" }
```

### Immediate creation (`200`)

```json
{
  "status": "success",
  "message": "GBP wallet created.",
  "data": {
    "account_id": "local-wallet-uuid",
    "currency": "GBP",
    "balance": "0.0000",
    "status": "active",
    "account_number": "12345678",
    "sort_code": "123456",
    "provider": "global",
    "capabilities": null
  }
}
```

### Verification or provisioning pending (`202`)

```json
{
  "status": "success",
  "message": "Global wallet verification or provisioning is pending.",
  "data": {
    "wallet": {
      "account_id": "local-wallet-uuid",
      "currency": "GBP",
      "status": "pending",
      "provider": "global",
      "capabilities": null
    },
    "verification": {
      "advanced_kyb_status": "action_required",
      "advanced_kyb_completed": false,
      "can_manage": true,
      "currencies": {},
      "action": {
        "type": "open_hosted_verification",
        "verification_url": "short-lived URL",
        "terms_url": "short-lived URL or null"
      }
    }
  }
}
```

Open `terms_url` first when both URLs are present, then open `verification_url`. After redirecting back to `/wallets/setup`, discard all query parameters from analytics and poll the verification endpoint every five seconds for up to two minutes. Thereafter show a manual refresh action.

## Continue or remediate

`POST /v1/business/:business_id/wallet-verification/continue`

```json
{ "currency": "GBP" }
```

The response uses the same verification shape. Open only the non-null hosted URL. A currency is included so the backend can request that endorsement's remediation without restarting the other endorsements.

## Status rendering

| Status | UI behavior |
|---|---|
| `not_started` | Show Open wallet for super admin. |
| `action_required` | Show Continue verification. |
| `under_review` | Show non-interactive review state and polling/manual refresh. |
| `approved` | Show Open wallet when `can_open`; otherwise use `wallet_status`. |
| `rejected` | Show safe support message; do not show provider reasons. |
| `paused` | Disable all global-wallet actions and show contact support. |
| `offboarded` | Disable all global-wallet actions and show contact support. |
| `unavailable` | Hide or disable the action with availability copy. |

`wallet_status` is `not_created`, `pending`, `active`, `frozen`, or `rejected`.

## Account details

- USD uses `account_number` plus `routing_details.bank_routing_number` and `routing_details.payment_rails`.
- EUR uses `iban` plus `bank_code` for BIC/SWIFT.
- GBP uses `account_number` plus `sort_code`.
- All variants may include `account_name`, `bank_name`, `bank_address`, and beneficiary address inside `routing_details`.

## Errors

- `401`: authenticate again.
- `403`: show Blaaiz-KYB or super-admin restriction from the safe message.
- `409`: refresh wallets; the requested active wallet already exists.
- `422`: show the safe validation/eligibility message.
- `429`: respect `Retry-After` and disable repeated clicks.
- `503`: show temporary unavailability and retry later.

## Analytics

Allowed events contain only business-safe state and currency:

- `global_wallet_selected`
- `global_wallet_verification_started`
- `global_wallet_verification_returned`
- `global_wallet_status_viewed`
- `global_wallet_ready`

Never include hosted URLs, provider IDs, bank details, requirement values, or rejection details.

## Acceptance checks

- First selection for any of the three currencies enters the same one-time verification flow.
- Partial endorsement approval renders each currency independently.
- A returning approved business can open another approved currency without repeating KYB.
- A regular admin can see status but cannot obtain hosted links.
- USD, EUR, and GBP account details use the correct fields and copy controls.
- No money-out action appears for these wallets.
