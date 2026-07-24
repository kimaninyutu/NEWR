# Business Interac Email — Frontend Engineering Handoff

## Overview

The business client integrates a two-stage Interac email workflow:

1. Submit an email and confirm the emailed OTP.
2. Poll or refresh wallet data until manual review changes the status to `approved` or `rejected`.

Only an approved email is returned in `interac_email`. Use `interac_email_status` as the source of truth for rendering the workflow.

## Types

```ts
export type BusinessInteracEmailStatus =
  | 'pending_verification'
  | 'processing'
  | 'approved'
  | 'rejected'

export interface BusinessCadWalletInteracFields {
  interac_email: string | null
  interac_email_status: BusinessInteracEmailStatus | null
  interac_email_rejection_reason: string | null
}

export interface StartBusinessInteracVerificationResponse {
  challenge_token: string
  email: string
}

export interface ConfirmBusinessInteracVerificationResponse {
  email: string
  status: 'processing'
  rejection_reason: null
}
```

## Start email verification

```http
POST /v1/business/:business_id/wallets/interac-email
Authorization: Bearer <business_access_token>
Content-Type: application/json
```

Request:

```json
{
  "email": "payments@example.com"
}
```

Successful response data:

```json
{
  "challenge_token": "32_CHARACTER_CHALLENGE_TOKEN",
  "email": "payments@example.com"
}
```

The backend normalizes the email to lowercase. Store the returned `challenge_token` only for the OTP confirmation step. Do not treat it as a long-lived credential.

## Confirm the OTP

```http
POST /v1/business/:business_id/wallets/interac-email/confirm
Authorization: Bearer <business_access_token>
Content-Type: application/json
```

Request:

```json
{
  "challenge_token": "TOKEN_FROM_START_RESPONSE",
  "code": "123456"
}
```

Successful response data:

```json
{
  "email": "payments@example.com",
  "status": "processing",
  "rejection_reason": null
}
```

The OTP is six digits and expires after 15 minutes. A successful challenge is consumed and cannot be replayed.

## Read the current status

Use the existing business wallet endpoints:

```http
GET /v1/business/:business_id/wallets
GET /v1/business/:business_id/wallets/:account_id
```

For the CAD wallet, read:

```json
{
  "interac_email": null,
  "interac_email_status": "processing",
  "interac_email_rejection_reason": null
}
```

Behavior by status:

| Status | Frontend behavior |
| --- | --- |
| `null` | Show the email submission form. |
| `pending_verification` | Show or restore the OTP step when a valid local challenge token exists. |
| `processing` | Show manual-review state and disable new submissions. |
| `approved` | Display `interac_email` as active. |
| `rejected` | Display `interac_email_rejection_reason` and allow a different email. |

`interac_email` is `null` for every status except `approved`.

## Client state

Recommended local state:

```ts
interface InteracVerificationState {
  submittedEmail: string
  challengeToken: string
  challengeCreatedAt: number
}
```

- Keep this state in memory or session storage, not permanent local storage.
- Clear it after successful OTP confirmation.
- Treat challenges older than 15 minutes as expired.
- If wallet status is `processing`, `approved`, or `rejected`, discard any stale local challenge.
- Prevent duplicate requests while either endpoint is loading.

## Refresh strategy

- Refresh wallet data immediately after successful OTP confirmation.
- Refresh when the wallet screen regains focus or the user manually retries.
- Optional polling while visible may use a conservative interval such as 30–60 seconds.
- Stop polling once the request becomes `approved` or `rejected`.
- Do not poll during the OTP-entry stage solely to validate the challenge.

## Error handling

| HTTP status | Meaning and handling |
| --- | --- |
| `401` | OTP/challenge is incorrect, invalid, or expired. Preserve the email, clear an expired challenge, and offer restart. |
| `403` | The account is unauthorized or the business has not completed KYB. Route to or explain the prerequisite. |
| `404` | The pending request no longer exists. Refresh wallet state and restart if no request is present. |
| `409` | The email was previously used, or the business already has an open/approved request. Refresh status before allowing another attempt. |
| `422` | Request validation failed. Render field-level errors returned by the API. |
| `5xx` | Preserve safe form state and show a retryable generic error. |

Do not infer status changes from error text. Refresh wallet data after `409` or `404` responses.

## Security and validation

- Require a syntactically valid email before submission.
- Accept exactly six numeric characters for the OTP.
- Never log the OTP or challenge token.
- Never place the challenge token in a URL or analytics event.
- Keep authorization scoped to the selected `business_id`.
- The backend enforces permanent uniqueness across business and individual Interac email history; frontend validation is only for usability.

## Frontend acceptance tests

- Submission sends a normalized email and advances to OTP entry on success.
- OTP confirmation sends both fields and advances to processing.
- Incorrect and expired OTP responses render the correct recovery state.
- Processing disables new submission and refreshes correctly.
- Approved displays the active email.
- Rejected displays the reason and accepts a different email.
- Previously used emails and existing open requests handle `409` without losing authoritative server state.
- Challenge tokens and OTP values do not appear in URLs, logs, or analytics.
