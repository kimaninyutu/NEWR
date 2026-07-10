# Business Onboarding — API Reference

Base URL: `/v1/business`

All dates are ISO 8601 strings (`YYYY-MM-DD` for date-only fields). All endpoints return JSON.

---

## Response Envelope

**Success**
```json
{
  "status": "success",
  "message": "Human-readable message.",
  "data": { ... }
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
  "message": "Validation failed.",
  "errors": {
    "field_name": "What is wrong with it."
  }
}
```

---

## Authentication

All `/v1/business/onboarding/*` endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <token>
```

The token is obtained from the login response. Auth endpoints (`/auth/*`) do not require a token.

---

## Phase 1 — Account Setup

### Register

`POST /v1/business/auth/register`

**Request**
```json
{
  "full_name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Secure123",
  "password_confirmation": "Secure123"
}
```

Password rules: 8–72 characters, at least one uppercase letter, one lowercase letter, one number.

**Response 201**
```json
{
  "status": "success",
  "message": "Business account created successfully.",
  "data": {
    "is_verified": false,
    "account": {
      "user_id": "abc123",
      "full_name": "Jane Doe",
      "email": "jane@example.com",
      "status": "active",
      "email_verified_at": null,
      "last_login_at": null,
      "created_at": "2026-05-12T10:00:00.000Z"
    }
  }
}
```

**Errors**
| Status | Meaning |
|---|---|
| 409 | Email already registered |
| 422 | Validation failed (see `errors`) |

---

### Verify Email

`POST /v1/business/auth/verify-email/:token`

The token comes from the link in the verification email. It is a 64-character alphanumeric string.

**Response 200**
```json
{
  "status": "success",
  "message": "Email verified successfully."
}
```

**Errors**
| Status | Meaning |
|---|---|
| 422 | Token invalid or already used |

---

### Login

`POST /v1/business/auth/login`

**Request**
```json
{
  "email": "jane@example.com",
  "password": "Secure123"
}
```

**Response 200 — email not yet verified**
```json
{
  "status": "success",
  "message": "Login successful.",
  "data": {
    "is_verified": false,
    "account": { ... }
  }
}
```

When `is_verified` is `false`, no `token` is returned. Prompt the user to verify their email before continuing.

**Response 200 — email verified**
```json
{
  "status": "success",
  "message": "Login successful.",
  "data": {
    "is_verified": true,
    "token": "<jwt>",
    "account": {
      "user_id": "abc123",
      "full_name": "Jane Doe",
      "email": "jane@example.com",
      "status": "active",
      "email_verified_at": "2026-05-12T10:05:00.000Z",
      "last_login_at": "2026-05-12T10:10:00.000Z",
      "created_at": "2026-05-12T10:00:00.000Z"
    }
  }
}
```

**Errors**
| Status | Meaning |
|---|---|
| 403 | Account suspended |
| 422 | Wrong email or password |
| 429 | Account temporarily locked. Response includes `retry_after_seconds`. |

---

### Forgot Password

`POST /v1/business/auth/forgot-password`

**Request**
```json
{ "email": "jane@example.com" }
```

**Response 200** — Always returns 200 regardless of whether the email exists (to avoid user enumeration).

---

### Verify Reset Token

`POST /v1/business/auth/verify-reset-token/:token`

Call this when the user lands on the reset password page (from the email link) to validate the token before showing the form.

**Response 200**
```json
{
  "status": "success",
  "message": "Reset token verified."
}
```

**Errors**
| Status | Meaning |
|---|---|
| 422 | Token invalid, already used, or expired (15 min TTL) |

---

### Reset Password

`POST /v1/business/auth/reset-password`

**Request**
```json
{
  "token": "<64-char token from email>",
  "password": "NewSecure456",
  "password_confirmation": "NewSecure456"
}
```

**Response 200**
```json
{
  "status": "success",
  "message": "Password reset successfully."
}
```

**Errors**
| Status | Meaning |
|---|---|
| 422 | Token invalid/expired, passwords don't match, or new password is same as old |

---

## Phase 2 — KYB Onboarding

All endpoints below require `Authorization: Bearer <token>` and a verified email. Returns `403` if email is not verified.

---

### Onboarding Metadata

`GET /v1/business/onboarding/metadata`

Returns allowed values for all enum fields used across the onboarding flow. Call this once on app load to populate dropdowns — do not hardcode these values in the client.

**Response 200**
```json
{
  "status": "success",
  "message": "Onboarding metadata retrieved.",
  "data": {
    "source_of_funds": [
      { "key": "business_revenue", "label": "Business Revenue" },
      { "key": "business_loans", "label": "Business Loans" },
      { "key": "investment_income", "label": "Investment Income" },
      { "key": "third_party_funds", "label": "Third-Party Funds" },
      { "key": "other", "label": "Other" }
    ],
    "business_type": [
      { "key": "llc", "label": "LLC" }
    ],
    "estimated_annual_revenue": [
      { "key": "0_99999", "label": "Under $100,000" },
      { "key": "100000_499999", "label": "$100,000 – $499,999" },
      { "key": "500000_999999", "label": "$500,000 – $999,999" },
      { "key": "1000000_4999999", "label": "$1,000,000 – $4,999,999" },
      { "key": "5000000_plus", "label": "$5,000,000+" }
    ],
    "account_purpose": [
      { "key": "receive_payments_for_goods_and_services", "label": "Receive Payments for Goods and Services" },
      { "key": "send_payments_for_goods_and_services", "label": "Send Payments for Goods and Services" },
      { "key": "send_receive_funds_related_parties", "label": "Send/Receive Funds (Related Parties)" },
      { "key": "other", "label": "Other" }
    ],
    "id_document_type": [
      { "key": "passport", "label": "Passport" },
      { "key": "drivers_license", "label": "Driver's License" },
      { "key": "residence_permit", "label": "Residence Permit" }
    ],
    "kyb_document_type": [
      { "key": "CERTIFICATE_OF_INCORPORATION", "label": "Certificate Of Incorporation" },
      { "key": "ARTICLES_OF_INCORPORATION", "label": "Articles Of Incorporation" },
      { "key": "BENEFICIAL_OWNERSHIP_CERTIFICATE", "label": "Beneficial Ownership Certificate" },
      { "key": "INCORPORATION_DOCUMENTS", "label": "Incorporation Documents" },
      { "key": "CAC_STATUS_REPORT", "label": "Cac Status Report" }
    ]
  }
}
```

---

### Resume Onboarding

`GET /v1/business/onboarding/progress`

Use this after login or on dashboard load to decide where to resume the KYB wizard. Returns the first business linked to the account, plus saved owners and KYB documents, and a server-computed `current_step`.

**Response 200 — brand new user**
```json
{
  "status": "success",
  "message": "Onboarding progress retrieved.",
  "data": {
    "current_step": "business",
    "business": null,
    "owners": [],
    "documents": []
  }
}
```

**Response 200 — onboarding in progress**
```json
{
  "status": "success",
  "message": "Onboarding progress retrieved.",
  "data": {
    "current_step": "owner_files",
    "business": {
      "business_id": "BIZ001",
      "business_name": "Acme Corp",
      "trading_name": null,
      "business_type": "llc",
      "registration_number": "RC123456",
      "incorporation_country": "NG",
      "country": "NG",
      "incorporation_date": "2019-03-12",
      "industry_type": "Software & SaaS",
      "business_description": "B2B SaaS platform for African logistics operators.",
      "source_of_funds": "business_revenue",
      "estimated_annual_revenue": "1000000_4999999",
      "expected_monthly_payments": 250,
      "account_purpose": "send_receive_funds_related_parties",
      "email": "contact@acme.com",
      "phone": "+2348012345678",
      "street": "12 Marina Street",
      "city": "Lagos",
      "state": "Lagos",
      "zip_code": "100001",
      "kyc_status": "pending",
      "kyc_started_at": "2026-05-12T10:00:00.000Z",
      "kyc_completed_at": null,
      "blaaiz_customer_id": "blaaiz-abc-001",
      "blaaiz_kyc_status": "PENDING",
      "blaaiz_admin_comments": null,
      "created_at": "2026-05-12T10:00:00.000Z"
    },
    "owners": [
      {
        "owner_id": "OWN001",
        "business_id": "BIZ001",
        "blaaiz_owner_id": "blaaiz-owner-001",
        "id_document_front_file_id": "file-abc-001",
        "id_document_back_file_id": null,
        "proof_of_address_file_id": null,
        "first_name": "Jane",
        "last_name": "Doe",
        "email": "jane@example.com",
        "phone": "+2348012345678",
        "dob": "1990-01-15",
        "nationality": "NG",
        "ownership_percentage": 100,
        "is_beneficial_owner": true,
        "is_signer": true,
        "has_control": true,
        "id_document_type": "passport",
        "id_document_number": "A12345678",
        "id_expiry_date": "2030-01-15",
        "street": "12 Marina Street",
        "city": "Lagos",
        "state": "Lagos",
        "zip_code": "100001",
        "country": "NG",
        "created_at": "2026-05-12T10:05:00.000Z"
      }
    ],
    "documents": [
      {
        "document_id": "DOC001",
        "business_id": "BIZ001",
        "file_id": "file-doc-001",
        "blaaiz_file_id": "blaaiz-doc-001",
        "type": "CERTIFICATE_OF_INCORPORATION",
        "name": "Acme Corp — Certificate of Incorporation.pdf",
        "description": "Filed 2019-03-12",
        "created_at": "2026-05-12T10:15:00.000Z"
      }
    ]
  }
}
```

**`current_step` routing**

| `current_step` | When returned |
|---|---|
| `business` | No business registered yet, or provider registration incomplete |
| `owners` | Business exists but no owner has been added |
| `owner_files` | At least one owner is missing `id_document_front_file_id` or `proof_of_address_file_id` |
| `documents` | Owners have required files but no KYB document has been registered |
| `submit` | Business, owners, required owner files, and KYB documents all exist |
| `submitted` | `blaaiz_kyc_status` is `PROCESSING`, `VERIFIED`, or `REJECTED` |

`id_document_back_file_id` is tracked but its requirement depends on `id_document_type` — the API does not block on it during the `owner_files` step.

**Errors**
| Status | Meaning |
|---|---|
| 403 | Email not verified |

---

### Step 1 — Register the Business

`POST /v1/business/onboarding`

All fields are required unless marked optional.

**Request**
```json
{
  "business_name": "Acme Corp",
  "business_type": "llc",
  "registration_number": "RC123456",
  "incorporation_country": "NG",
  "incorporation_date": "2019-03-12",
  "industry_type": "Software & SaaS",
  "business_description": "B2B SaaS platform for African logistics operators.",
  "source_of_funds": "business_revenue",
  "estimated_annual_revenue": "1000000_4999999",
  "expected_monthly_payments": 250,
  "account_purpose": "send_receive_funds_related_parties",
  "email": "contact@acme.com",
  "phone": "+2348012345678",
  "street": "12 Marina Street",
  "city": "Lagos",
  "state": "Lagos",
  "zip_code": "100001",

  "trading_name": "Acme"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `business_name` | string | Yes | Max 150 characters |
| `business_type` | string | Yes | See metadata endpoint for allowed values |
| `registration_number` | string | Yes | Max 100 characters — must be unique |
| `incorporation_country` | string | Yes | ISO 3166-1 alpha-2, e.g. `NG` |
| `incorporation_date` | string | Yes | `YYYY-MM-DD` |
| `industry_type` | string | Yes | Max 100 characters |
| `business_description` | string | Yes | Max 1000 characters |
| `source_of_funds` | string | Yes | See metadata endpoint for allowed values |
| `estimated_annual_revenue` | string | Yes | See metadata endpoint for allowed values |
| `expected_monthly_payments` | integer | Yes | Non-negative integer |
| `account_purpose` | string | Yes | See metadata endpoint for allowed values |
| `email` | string | Yes | Valid email address |
| `phone` | string | Yes | E.164 format, e.g. `+2348012345678` |
| `street` | string | Yes | Max 255 characters |
| `city` | string | Yes | Max 100 characters |
| `state` | string | Yes | Max 100 characters |
| `zip_code` | string | Yes | Must be a valid postal code for `incorporation_country` |
| `trading_name` | string | No | Max 150 characters |

`country` is always set equal to `incorporation_country` by the server — do not send it separately.

**Response 201**
```json
{
  "status": "success",
  "message": "Business registered. Add beneficial owners next.",
  "data": {
    "business": {
      "business_id": "BIZ001",
      "business_name": "Acme Corp",
      "trading_name": null,
      "business_type": "llc",
      "registration_number": "RC123456",
      "incorporation_country": "NG",
      "country": "NG",
      "incorporation_date": "2019-03-12",
      "industry_type": "Software & SaaS",
      "business_description": "B2B SaaS platform for African logistics operators.",
      "source_of_funds": "business_revenue",
      "estimated_annual_revenue": "1000000_4999999",
      "expected_monthly_payments": 250,
      "account_purpose": "send_receive_funds_related_parties",
      "email": "contact@acme.com",
      "phone": "+2348012345678",
      "street": "12 Marina Street",
      "city": "Lagos",
      "state": "Lagos",
      "zip_code": "100001",
      "kyc_status": "pending",
      "kyc_started_at": "2026-05-12T10:00:00.000Z",
      "kyc_completed_at": null,
      "blaaiz_customer_id": "blaaiz-abc-001",
      "blaaiz_kyc_status": "PENDING",
      "blaaiz_admin_comments": null,
      "created_at": "2026-05-12T10:00:00.000Z"
    }
  }
}
```

> Save `business_id` — it is required for all subsequent onboarding steps.

**Errors**
| Status | Meaning |
|---|---|
| 403 | Email not verified |
| 409 | Registration number already exists for a different business |
| 422 | Validation failed (see `errors`) |
| 429 | Rate limited (max 3 requests per minute) |

---

### Step 2 — Add a Beneficial Owner

`POST /v1/business/onboarding/:business_id/owners`

Call once per owner. Repeat for each additional owner. All owners' `ownership_percentage` values must sum to exactly 100 before the business can be submitted.

All fields are required unless marked optional.

**Request**
```json
{
  "first_name": "Jane",
  "last_name": "Doe",
  "email": "jane@example.com",
  "dob": "1990-01-15",
  "nationality": "NG",
  "id_document_type": "passport",
  "ownership_percentage": 60,

  "phone": "+2348012345678",
  "id_document_number": "A12345678",
  "id_expiry_date": "2030-01-15",
  "street": "12 Marina Street",
  "city": "Lagos",
  "state": "Lagos",
  "zip_code": "100001",
  "country": "NG",
  "is_beneficial_owner": true,
  "is_signer": true,
  "has_control": true
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `first_name` | string | Yes | Max 100 characters |
| `last_name` | string | Yes | Max 100 characters |
| `email` | string | Yes | Must be unique across owners for this business |
| `dob` | string | Yes | `YYYY-MM-DD` — must be at least 18 years ago at submit time |
| `nationality` | string | Yes | ISO 3166-1 alpha-2, e.g. `NG` |
| `id_document_type` | string | Yes | One of: `passport`, `drivers_license`, `residence_permit` |
| `ownership_percentage` | number | Yes | 0–100 — all owners must sum to exactly 100 at submit time |
| `phone` | string | No | E.164 format |
| `id_document_number` | string | No | Max 100 characters |
| `id_expiry_date` | string | No | `YYYY-MM-DD` — must be a future date at submit time if provided |
| `street` | string | No | Max 255 characters |
| `city` | string | No | Max 100 characters |
| `state` | string | No | Max 100 characters |
| `zip_code` | string | No | Max 20 characters |
| `country` | string | No | ISO 3166-1 alpha-2 |
| `is_beneficial_owner` | boolean | No | |
| `is_signer` | boolean | No | |
| `has_control` | boolean | No | |

**Response 201**
```json
{
  "status": "success",
  "message": "Owner added.",
  "data": {
    "owner_id": "OWN001",
    "blaaiz_owner_id": "blaaiz-owner-001"
  }
}
```

> Save `owner_id` — it is required for file upload steps.

**Errors**
| Status | Meaning |
|---|---|
| 403 | Email not verified |
| 404 | Business not found or caller has no access |
| 422 | Validation failed, ownership total would exceed 100%, or business is already PROCESSING/VERIFIED |

---

### Update a Beneficial Owner

`PATCH /v1/business/onboarding/:business_id/owners/:owner_id`

Updates one or more fields on an existing owner. All fields are optional — only send the fields you want to change. The owner is synced to Blaaiz automatically if it has already been registered with them.

Cannot be called once the business is `PROCESSING` or `VERIFIED`.

**Request**
```json
{
  "first_name": "Henry",
  "ownership_percentage": 50
}
```

Accepted fields (all optional):

| Field | Type | Notes |
|---|---|---|
| `first_name` | string | Max 100 characters |
| `last_name` | string | Max 100 characters |
| `email` | string | Valid email |
| `phone` | string | E.164 format |
| `dob` | string | `YYYY-MM-DD` |
| `nationality` | string | ISO 3166-1 alpha-2 |
| `ownership_percentage` | number | 0–100 — total across all owners must not exceed 100 |
| `id_document_type` | string | One of: `passport`, `drivers_license`, `residence_permit` |
| `id_document_number` | string | Max 100 characters |
| `id_expiry_date` | string | `YYYY-MM-DD` |
| `street` | string | Max 255 characters |
| `city` | string | Max 100 characters |
| `state` | string | Max 100 characters |
| `zip_code` | string | Max 20 characters |
| `country` | string | ISO 3166-1 alpha-2 |
| `is_beneficial_owner` | boolean | |
| `is_signer` | boolean | |
| `has_control` | boolean | |

**Response 200**
```json
{
  "status": "success",
  "message": "Owner updated.",
  "data": {
    "owner": {
      "owner_id": "OWN001",
      "business_id": "BIZ001",
      "blaaiz_owner_id": "blaaiz-owner-001",
      "first_name": "Henry",
      "last_name": "Doe",
      "email": "henry@example.com",
      "phone": "+2348012345678",
      "dob": "1990-01-15",
      "nationality": "NG",
      "ownership_percentage": 50,
      "is_beneficial_owner": true,
      "is_signer": true,
      "has_control": true,
      "id_document_type": "passport",
      "id_document_number": "A12345678",
      "id_expiry_date": "2030-01-15",
      "street": "12 Marina Street",
      "city": "Lagos",
      "state": "Lagos",
      "zip_code": "100001",
      "country": "NG",
      "id_document_front_file_id": "file-abc-001",
      "id_document_back_file_id": null,
      "proof_of_address_file_id": null,
      "created_at": "2026-05-12T10:05:00.000Z"
    }
  }
}
```

**Errors**
| Status | Meaning |
|---|---|
| 403 | Email not verified |
| 404 | Business or owner not found, or caller has no access |
| 422 | Validation failed, updated ownership total would exceed 100%, or business is already PROCESSING/VERIFIED |

---

### Step 3a — Get Owner File Upload URL

`POST /v1/business/onboarding/:business_id/owners/:owner_id/files/presigned-url`

**Request**
```json
{ "file_category": "id_document_front" }
```

Allowed values for `file_category`:
- `id_document_front` — required for every owner
- `id_document_back` — required when `id_document_type` is `drivers_license`; must not be uploaded for `passport`
- `proof_of_address` — required for every owner

**Response 200**
```json
{
  "status": "success",
  "message": "Presigned URL generated.",
  "data": {
    "file_id": "file-abc-001",
    "url": "https://s3.amazonaws.com/...",
    "headers": {
      "Content-Type": "image/jpeg"
    }
  }
}
```

> Upload the file directly to `url` using a `PUT` request with the provided `headers`. Max 25 MB. Accepted types: `application/pdf`, `image/jpeg`, `image/png`. Do not upload through the app server.

> Save `file_id` — it is needed in the next step.

---

### Step 3b — Register Uploaded Owner Files

`POST /v1/business/onboarding/:business_id/owners/:owner_id/files`

After uploading to S3, register the file IDs against the owner. Include only the files you just uploaded.

**Request**
```json
{
  "id_document_front": "file-abc-001",
  "id_document_back": "file-abc-002",
  "proof_of_address": "file-abc-003"
}
```

Allowed keys: `id_document_front`, `id_document_back`, `proof_of_address`. At least one key is required.

**Response 200**
```json
{
  "status": "success",
  "message": "Owner files registered."
}
```

---

### Step 4a — Get KYB Document Upload URL

`POST /v1/business/onboarding/:business_id/documents/presigned-url`

**Request**
```json
{ "file_category": "certificate_of_incorporation" }
```

`file_category` is a free-text label. Use a value that meaningfully describes the document (e.g. `certificate_of_incorporation`, `memorandum_of_association`).

**Response 200**
```json
{
  "status": "success",
  "message": "Presigned URL generated.",
  "data": {
    "file_id": "file-doc-001",
    "url": "https://s3.amazonaws.com/...",
    "headers": {
      "Content-Type": "application/pdf"
    }
  }
}
```

---

### Step 4b — Register a KYB Document

`POST /v1/business/onboarding/:business_id/documents`

**Request**
```json
{
  "type": "CERTIFICATE_OF_INCORPORATION",
  "name": "Acme Corp — Certificate of Incorporation.pdf",
  "file_id": "file-doc-001",
  "description": "Filed 2019-03-12, CAC"
}
```

| Field | Required | Notes |
|---|---|---|
| `type` | Yes | Blaaiz document type — see formation types below |
| `name` | Yes | Human-readable filename |
| `file_id` | Yes | The ID returned in step 4a |
| `description` | No | Any additional context |

**Formation document types** (at least one required before submit):
- `CERTIFICATE_OF_INCORPORATION`
- `ARTICLES_OF_INCORPORATION`
- `BENEFICIAL_OWNERSHIP_CERTIFICATE`
- `INCORPORATION_DOCUMENTS`
- `CAC_STATUS_REPORT`

**Response 201**
```json
{
  "status": "success",
  "message": "KYB document registered.",
  "data": {
    "document_id": "DOC001",
    "blaaiz_file_id": "blaaiz-doc-001"
  }
}
```

Repeat steps 4a + 4b for each document.

---

### Step 5 — Submit for Verification

`POST /v1/business/onboarding/:business_id/submit`

Submits the business to the KYB provider for review. This is a one-time action — it cannot be undone or repeated.

The server validates the following preconditions before contacting the KYB provider. The 422 response message will name the specific failing check:

| Precondition | Checked by | Fix |
|---|---|---|
| At least one owner | Server | Add an owner (step 2) |
| Every owner has `id_document_front` and `proof_of_address` | Server | Upload the files (steps 3a + 3b) |
| All owner percentages sum to exactly 100% | Server | Adjust percentages across all owners (use update owner endpoint) |
| `drivers_license` owners have `id_document_back` | Blaaiz | Upload back side (steps 3a + 3b) |
| Every owner's `dob` is at least 18 years ago | Blaaiz | Correct the owner's date of birth (use update owner endpoint) |
| Every owner's `id_expiry_date` (if set) is future | Blaaiz | Replace with a current document (use update owner endpoint) |
| Owner emails are unique within the business | Blaaiz | Update a duplicate email (use update owner endpoint) |
| At least one formation document | Blaaiz | Register a formation document (steps 4a + 4b) |

**Response 200**
```json
{
  "status": "success",
  "message": "Business submitted for verification."
}
```

After this, `blaaiz_kyc_status` transitions from `PENDING` → `PROCESSING`.

**Errors**
| Status | Meaning |
|---|---|
| 403 | Email not verified |
| 404 | Business not found or caller has no access |
| 422 | Already submitted, or Blaaiz readiness check failed (message names the gap) |
| 429 | Rate limited (max 3 requests per minute) |

---

## Phase 3 — Verification Status

After submission, the relevant fields on the business object are:

| Field | Type | Description |
|---|---|---|
| `kyc_status` | `"pending"` \| `"approved"` \| `"failed"` | App-level KYB status |
| `blaaiz_kyc_status` | `"PENDING"` \| `"PROCESSING"` \| `"VERIFIED"` \| `"REJECTED"` | Provider-level status |
| `blaaiz_admin_comments` | string or `null` | Rejection reason from Blaaiz — check this and per-owner/document comments on rejection |
| `kyc_completed_at` | ISO string or `null` | Set when approved or rejected |

### Status transitions

```
PENDING → PROCESSING → VERIFIED   (kyc_status: approved)
                     → REJECTED   (kyc_status: failed)
```

### What to show per status

| `blaaiz_kyc_status` | UI State |
|---|---|
| `PENDING` | Onboarding in progress (not yet submitted) |
| `PROCESSING` | Under review — show a waiting screen (typically 1–5 business days) |
| `VERIFIED` | Approved — business is active |
| `REJECTED` | Failed — show `blaaiz_admin_comments`, prompt user to contact support |

---

## Common Error Status Codes

| Code | Meaning |
|---|---|
| 400 | Bad request |
| 401 | Missing or invalid token |
| 403 | Forbidden (email not verified, or insufficient role) |
| 404 | Resource not found |
| 409 | Conflict (duplicate) |
| 422 | Validation error — check `errors` object |
| 429 | Rate limited or account locked |
| 500 | Server error |
