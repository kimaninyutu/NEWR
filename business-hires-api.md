# Business Hires — API Reference

Base URL: `/v1/business`

Phase 1 lets a business draft, submit, update, and invite direct employees, global employees, and contractors, upload optional contractor documents, and read/filter its team roster. It does not include invite redemption, onboarding progress updates, termination, payroll execution, devices, healthcare, or pension.

## Authentication and access

Every endpoint requires:

```http
Authorization: Bearer <business-access-token>
Content-Type: application/json
```

The authenticated business account must have a verified email, the selected business must have internal `kyc_status = approved`, and the account must hold an `admin` or `super_admin` role for `:business_id`. Records owned by another business are returned as `404`.

## Conventions

- Date-only values use `YYYY-MM-DD`.
- Timestamps use ISO 8601 UTC, for example `2026-09-11T12:00:00.000Z`.
- Times use 24-hour `HH:mm` on input. Responses normalize database times to `HH:mm`.
- Phone numbers use E.164, for example `+14165550123`.
- Countries use uppercase ISO 3166-1 alpha-2 codes. Lowercase input is normalized.
- Currencies use uppercase ISO 4217 codes. The metadata response is the source of accepted values.
- Money is returned as decimal strings with up to four stored decimal places; do not parse it through binary floating-point when precision matters.
- `job_description` is nullable text, not a document.
- To represent “all” in a filter, omit that query parameter. Do not send `category=all` or `onboarding_completed=all`.
- Raw invitation tokens and token hashes are never returned. A new invitation expires after seven days.

## Response envelopes

Success:

```json
{
  "status": "success",
  "message": "Human-readable message.",
  "data": {}
}
```

Operational error:

```json
{
  "status": "error",
  "message": "Human-readable message."
}
```

Request validation error:

```json
{
  "status": "error",
  "message": "Validation failed.",
  "errors": {
    "compensation.currency": "compensation.currency must be a valid ISO 4217 code."
  }
}
```

An object-storage validation error raised after body validation uses the standard error envelope with the field map under `data.errors`.

## Derived category

| Submitted values | Returned `category` |
|---|---|
| `worker_type=employee`, `employment_entity=business` | `direct_employee` |
| `worker_type=employee`, `employment_entity=rolla` | `global_employee` |
| `worker_type=contractor` | `contractor` |
| Incomplete draft without enough category fields | `null` |

## Metadata

### `GET /v1/business/:business_id/hires/metadata`

Returns all select and filter values accepted by the create/list validators, plus contractor-upload limits.

Path parameters:

| Name | Type | Required | Notes |
|---|---|---:|---|
| `business_id` | string | Yes | Business public ID. |

Response `200`:

```json
{
  "status": "success",
  "message": "Hire metadata retrieved.",
  "data": {
    "statuses": [{ "key": "draft", "label": "Draft" }, { "key": "submitted", "label": "Submitted" }],
    "worker_types": [{ "key": "employee", "label": "Employee" }, { "key": "contractor", "label": "Contractor" }],
    "employment_entities": [{ "key": "business", "label": "Business" }, { "key": "rolla", "label": "Rolla" }],
    "categories": [{ "key": "direct_employee", "label": "Direct Employee" }, { "key": "global_employee", "label": "Global Employee" }, { "key": "contractor", "label": "Contractor" }],
    "onboarding_completion": [{ "key": "true", "label": "Completed" }, { "key": "false", "label": "Incomplete" }],
    "employment_types": [{ "key": "full_time", "label": "Full Time" }, { "key": "part_time", "label": "Part Time" }, { "key": "temporary", "label": "Temporary" }, { "key": "intern", "label": "Intern" }],
    "work_types": [{ "key": "physical", "label": "Physical" }, { "key": "remote", "label": "Remote" }, { "key": "hybrid", "label": "Hybrid" }],
    "pay_frequencies": [{ "key": "weekly", "label": "Weekly" }, { "key": "biweekly", "label": "Biweekly" }, { "key": "semimonthly", "label": "Semimonthly" }, { "key": "monthly", "label": "Monthly" }],
    "contractor_rate_types": [{ "key": "hourly", "label": "Hourly" }, { "key": "daily", "label": "Daily" }, { "key": "weekly", "label": "Weekly" }, { "key": "monthly", "label": "Monthly" }, { "key": "fixed", "label": "Fixed" }],
    "weekdays": [{ "key": "monday", "label": "Monday" }, { "key": "tuesday", "label": "Tuesday" }, { "key": "wednesday", "label": "Wednesday" }, { "key": "thursday", "label": "Thursday" }, { "key": "friday", "label": "Friday" }, { "key": "saturday", "label": "Saturday" }, { "key": "sunday", "label": "Sunday" }],
    "document_categories": [{ "key": "contract_agreement", "label": "Contract Agreement" }, { "key": "compliance", "label": "Compliance" }, { "key": "additional", "label": "Additional" }],
    "onboarding_document_source_types": [{ "key": "upload", "label": "Upload" }, { "key": "link", "label": "Link" }],
    "max_onboarding_documents": 5,
    "allowance_types": [{ "key": "fixed", "label": "Fixed" }, { "key": "additional", "label": "Additional" }],
    "time_off_policy_types": [{ "key": "minimum_legal", "label": "Minimum Legal" }, { "key": "specific", "label": "Specific" }],
    "first_payment_types": [{ "key": "calculated", "label": "Calculated" }, { "key": "full", "label": "Full" }, { "key": "custom", "label": "Custom" }],
    "currencies": [{ "key": "CAD", "label": "CAD" }, { "key": "GBP", "label": "GBP" }, { "key": "NGN", "label": "NGN" }, { "key": "USD", "label": "USD" }],
    "uploads": {
      "accepted_mime_types": ["image/jpeg", "image/png", "application/pdf"],
      "max_size_bytes": 5242880
    }
  }
}
```

`currencies` contains the complete ISO 4217 set supported by the running Node.js/ICU build; the four entries above illustrate the item shape.

Errors: `401` missing/invalid token, `403` unverified email or unapproved KYB, `404` no role on the business.

## Contractor document upload

### `POST /v1/business/:business_id/hires/documents/presigned-url`

Creates a one-hour URL for a direct `PUT` into the private R2 bucket. This endpoint is only for documents that will be attached to a contractor submission.

Request fields:

| Field | Type | Required | Nullable | Allowed values / validation |
|---|---|---:|---:|---|
| `file_name` | string | Yes | No | Maximum 255 chars; extension must match MIME type; `.jpg`, `.jpeg`, `.png`, `.pdf`. |
| `category` | string | Yes | No | `contract_agreement`, `compliance`, `additional`. |
| `content_type` | string | Yes | No | `image/jpeg`, `image/png`, `application/pdf`. |
| `size_bytes` | integer | Yes | No | `1` through `5242880` (5 MiB). |

Send the browser's raw integer `File.size`. For example, a 512 KiB file is `524288`, not `0.5`.

Request:

```json
{
  "file_name": "signed-contract.pdf",
  "category": "contract_agreement",
  "content_type": "application/pdf",
  "size_bytes": 204800
}
```

Response `200`:

```json
{
  "status": "success",
  "message": "Hire document upload URL created.",
  "data": {
    "upload_url": "https://private-r2.example.com/signed-url",
    "file_key": "business-hires/BIZ_a1b2/documents/08fb51ce-9880-424c-8758-6d8f646ecab8.pdf",
    "expires_at": "2026-09-11T13:00:00.000Z",
    "method": "PUT",
    "headers": { "Content-Type": "application/pdf" }
  }
}
```

Upload the raw file bytes before final submission:

```http
PUT <data.upload_url>
Content-Type: application/pdf

<binary file bytes>
```

Then copy `file_key` and the original metadata into `documents` on the create-hire payload. The final submission verifies that the key is under the current business prefix and exists in private R2.

Errors: `401`, `403`, `404` as above; `422` invalid category/type/size/extension; `500` private storage unavailable.

## Employee onboarding document upload

### `POST /v1/business/:business_id/hires/onboarding-documents/presigned-url`

Creates a one-hour private R2 upload URL for an employee-facing document. These files are separate from contractor compliance documents.

Request:

```json
{
  "file_name": "employment-contract.pdf",
  "content_type": "application/pdf",
  "size_bytes": 524288
}
```

`size_bytes` must be the browser's integer `File.size`, from `1` through `5242880`. Accepted types are JPG, PNG, and PDF, and the filename extension must match `content_type`.

Response `200`:

```json
{
  "status": "success",
  "message": "Onboarding document upload URL created.",
  "data": {
    "upload_url": "https://private-r2.example.com/signed-url",
    "file_key": "business-hires/BIZ_a1b2/onboarding-documents/08fb51ce-9880-424c-8758-6d8f646ecab8.pdf",
    "expires_at": "2026-09-17T13:00:00.000Z",
    "method": "PUT",
    "headers": { "Content-Type": "application/pdf" }
  }
}
```

Upload the raw bytes with the returned method and headers, then copy the file key and original metadata into an `onboarding_documents` upload entry. Errors: `401`, `403`, `404`, `422` for invalid file data, and `500` when private storage is unavailable.

## Create a hire

### `POST /v1/business/:business_id/hires`

Creates a draft or submitted hire. Omit `status` for the backwards-compatible submitted behavior. Both states begin onboarding-incomplete, and neither creation nor draft finalization sends an invitation. Use the explicit invitation endpoint when the record is ready.

### Request fields

| Field | Type | Required | Nullable | Allowed values / validation |
|---|---|---:|---:|---|
| `status` | string | No | No | `draft`, `submitted`; defaults to `submitted`. Drafts may omit all form fields. |
| `worker_type` | string | Yes | No | `employee`, `contractor`. |
| `employment_entity` | string | Employee only | No | `business`, `rolla`; must be omitted for contractors. |
| `full_name` | string | Yes | No | Trimmed, 1–150 chars. |
| `email` | string | Yes | No | Valid email, normalized lowercase; unique case-insensitively per business. |
| `phone` | string | Yes | No | Valid E.164; normalized by libphonenumber. |
| `country` | string | Yes | No | ISO alpha-2; normalized uppercase. |
| `state_province` | string | No | Yes | Maximum 100 chars. |
| `city` | string | No | Yes | Maximum 100 chars. |
| `job_title` | string | Yes | No | 1–150 chars. |
| `department` | string | No | Yes | Maximum 100 chars. |
| `manager_name` | string | No | Yes | Free text, maximum 150 chars. |
| `employee_id` | string | No | Yes | Maximum 100 chars; if set, unique case-insensitively per business. |
| `job_description` | string | No | Yes | Plain text, maximum 5,000 chars. |
| `employment_type` | string | Employee only | No | `full_time`, `part_time`, `temporary`, `intern`; omit for contractor. |
| `work_type` | string | Employee only | No | `physical`, `remote`, `hybrid`; omit for contractor. |
| `start_date` | string | Yes | No | Valid `YYYY-MM-DD`. |
| `end_date` | string | No | Yes | Valid `YYYY-MM-DD`, on/after start date. |
| `working_hours_per_week` | number | No | Yes | Greater than 0, at most 168. |
| `working_days` | string[] | No | Yes | Unique metadata weekday keys; defaults to `[]`. |
| `daily_start_time` | string | No | Yes | `HH:mm`. |
| `daily_end_time` | string | No | Yes | `HH:mm`, later than start when both are set. |
| `compensation` | object | Yes | No | Fields below. |
| `compensation.amount` | decimal string or number | Yes | No | Positive, at most 15 integer and 4 fractional digits. |
| `compensation.currency` | string | Yes | No | Metadata ISO 4217 key; normalized uppercase. |
| `compensation.pay_frequency` | string | Yes | No | `weekly`, `biweekly`, `semimonthly`, `monthly`. |
| `compensation.rate_type` | string | Contractor only | No | `hourly`, `daily`, `weekly`, `monthly`, `fixed`; omit for employee. |
| `compensation.signup_bonus` | decimal string or number | No | Yes | Non-negative, up to 4 fractional digits. |
| `compensation.allowances` | object[] | No | Yes | Maximum 20; defaults to `[]`. |
| `compensation.allowances[].type` | string | Per item | No | `fixed`, `additional`. |
| `compensation.allowances[].name` | string | Per item | No | 1–100 chars. |
| `compensation.allowances[].amount` | decimal string or number | Per item | No | Positive, up to 4 fractional digits. |
| `compensation.allowances[].frequency` | string | No | Yes | Maximum 30 chars. |
| `compensation.time_off` | object | No | Yes | Employee only. |
| `compensation.time_off.policy_type` | string | When object supplied | No | `minimum_legal`, `specific`. |
| `compensation.time_off.*_leave_days` | integer | No | Yes | 0–365. Supported prefixes: sick, annual, personal, maternity, paternity, parental. |
| `compensation.termination_notice_days` | integer | No | Yes | 0–3650. |
| `compensation.probation_period_days` | integer | No | Yes | 0–3650. |
| `compensation.payment_terms` | object | No | Yes | Contractor only. |
| `compensation.payment_terms.payment_due` | string | No | Yes | Free text, maximum 100 chars, e.g. `Net 15`. |
| `compensation.payment_terms.payment_date` | string | No | Yes | Free text, maximum 100 chars. |
| `compensation.payment_terms.first_payment_date` | string | No | Yes | Valid `YYYY-MM-DD`. |
| `compensation.payment_terms.first_payment_type` | string | No | Yes | `calculated`, `full`, `custom`. |
| `compensation.payment_terms.first_payment_amount` | decimal string or number | For custom first payment | Yes | Non-negative decimal. |
| `documents` | object[] | No | Yes | Contractor only, maximum 20; defaults to `[]`. |
| `documents[].category` | string | Per item | No | `contract_agreement`, `compliance`, `additional`. |
| `documents[].file_key` | string | Per item | No | Value returned by presign endpoint; unique in this payload and business-scoped. |
| `documents[].file_name` | string | Per item | No | Maximum 255 chars; extension matches MIME. |
| `documents[].content_type` | string | Per item | No | Accepted upload MIME type. |
| `documents[].size_bytes` | integer | Per item | No | 1–5 MiB. |
| `onboarding_documents` | object[] | No | Yes | Employee only; maximum 5; defaults to `[]`. Array order is preserved. |
| `onboarding_documents[].title` | string | Per item | No | Required, trimmed, maximum 150 chars. |
| `onboarding_documents[].source_type` | string | Per item | No | `upload` or `link`. |
| `onboarding_documents[].file_key` | string | Upload only | No | Business-scoped key returned by the onboarding-document presign endpoint. |
| `onboarding_documents[].file_name` | string | Upload only | No | Maximum 255 chars; extension must match MIME type. |
| `onboarding_documents[].content_type` | string | Upload only | No | `image/jpeg`, `image/png`, or `application/pdf`. |
| `onboarding_documents[].size_bytes` | integer | Upload only | No | `1` through `5242880`. |
| `onboarding_documents[].url` | HTTPS URL | Link only | No | Fully qualified HTTPS URL, maximum 2,048 chars. |

### Direct employee payload

```json
{
  "worker_type": "employee",
  "employment_entity": "business",
  "full_name": "Ada Lovelace",
  "email": "ada@example.com",
  "phone": "+14165550123",
  "country": "CA",
  "state_province": "Ontario",
  "city": "Toronto",
  "job_title": "Backend Engineer",
  "department": "Engineering",
  "manager_name": "Grace Hopper",
  "employee_id": "ENG-001",
  "job_description": "Build and maintain reliable payment APIs.",
  "employment_type": "full_time",
  "work_type": "hybrid",
  "start_date": "2026-10-01",
  "working_hours_per_week": 40,
  "working_days": ["monday", "tuesday", "wednesday", "thursday", "friday"],
  "daily_start_time": "09:00",
  "daily_end_time": "17:00",
  "compensation": {
    "amount": "120000.50",
    "currency": "CAD",
    "pay_frequency": "monthly",
    "signup_bonus": "2500",
    "allowances": [{ "type": "fixed", "name": "Home office", "amount": "100", "frequency": "monthly" }],
    "time_off": { "policy_type": "specific", "annual_leave_days": 20, "sick_leave_days": 10 },
    "termination_notice_days": 30,
    "probation_period_days": 90
  },
  "onboarding_documents": [
    {
      "title": "Employment Contract",
      "source_type": "upload",
      "file_key": "business-hires/BIZ_a1b2/onboarding-documents/08fb51ce-9880-424c-8758-6d8f646ecab8.pdf",
      "file_name": "employment-contract.pdf",
      "content_type": "application/pdf",
      "size_bytes": 524288
    },
    {
      "title": "Tax Declaration Form",
      "source_type": "link",
      "url": "https://docs.example.com/tax-form"
    }
  ]
}
```

### Global employee payload

Global employee data has the same shape as a direct employee; submit `employment_entity: "rolla"`. Currency is independent of entity:

```json
{
  "worker_type": "employee",
  "employment_entity": "rolla",
  "full_name": "Kwame Mensah",
  "email": "kwame@example.com",
  "phone": "+233201234567",
  "country": "GH",
  "job_title": "Customer Success Manager",
  "job_description": "Support global business customers.",
  "employment_type": "full_time",
  "work_type": "remote",
  "start_date": "2026-10-15",
  "compensation": { "amount": "48000", "currency": "USD", "pay_frequency": "monthly" }
}
```

### Contractor payload with document

```json
{
  "worker_type": "contractor",
  "full_name": "Lin Chen",
  "email": "lin@example.com",
  "phone": "+442079460123",
  "country": "GB",
  "job_title": "Product Consultant",
  "job_description": "Advise the product and operations teams.",
  "start_date": "2026-10-01",
  "end_date": "2027-03-31",
  "compensation": {
    "amount": "850.25",
    "currency": "GBP",
    "pay_frequency": "monthly",
    "rate_type": "daily",
    "payment_terms": {
      "payment_due": "Net 15",
      "first_payment_date": "2026-10-15",
      "first_payment_type": "custom",
      "first_payment_amount": "4250"
    }
  },
  "documents": [{
    "category": "contract_agreement",
    "file_key": "business-hires/BIZ_a1b2/documents/08fb51ce-9880-424c-8758-6d8f646ecab8.pdf",
    "file_name": "signed-contract.pdf",
    "content_type": "application/pdf",
    "size_bytes": 204800
  }]
}
```

Response `201` (direct employee example):

```json
{
  "status": "success",
  "message": "Hire added.",
  "data": {
    "hire": {
      "hire_id": "Hr8R4dYwF0QkLp2mX9Za",
      "business_id": "BIZ_a1b2",
      "status": "submitted",
      "worker_type": "employee",
      "employment_entity": "business",
      "category": "direct_employee",
      "full_name": "Ada Lovelace",
      "email": "ada@example.com",
      "phone": "+14165550123",
      "country": "CA",
      "state_province": "Ontario",
      "city": "Toronto",
      "job_title": "Backend Engineer",
      "department": "Engineering",
      "manager_name": "Grace Hopper",
      "employee_id": "ENG-001",
      "job_description": "Build and maintain reliable payment APIs.",
      "employment_type": "full_time",
      "work_type": "hybrid",
      "start_date": "2026-10-01",
      "end_date": null,
      "working_hours_per_week": "40.00",
      "working_days": ["monday", "tuesday", "wednesday", "thursday", "friday"],
      "daily_start_time": "09:00",
      "daily_end_time": "17:00",
      "compensation": {
        "amount": "120000.5000",
        "currency": "CAD",
        "pay_frequency": "monthly",
        "rate_type": null,
        "signup_bonus": "2500.0000",
        "allowances": [{ "type": "fixed", "name": "Home office", "amount": "100", "frequency": "monthly" }],
        "time_off": { "policy_type": "specific", "annual_leave_days": 20, "sick_leave_days": 10 },
        "termination_notice_days": 30,
        "probation_period_days": 90,
        "payment_terms": null
      },
      "onboarding_completed": false,
      "onboarding_completed_at": null,
      "invited_at": null,
      "invitation_expires_at": null,
      "invitation_queued_at": null,
      "documents": [],
      "onboarding_documents": [
        {
          "document_id": "Od2mX9ZaHr8R4dYwF0Qk",
          "title": "Employment Contract",
          "source_type": "upload",
          "file_key": "business-hires/BIZ_a1b2/onboarding-documents/08fb51ce-9880-424c-8758-6d8f646ecab8.pdf",
          "file_name": "employment-contract.pdf",
          "content_type": "application/pdf",
          "size_bytes": 524288,
          "url": null,
          "download_url": null,
          "download_url_expires_at": null,
          "created_at": "2026-09-11T12:00:00.000Z"
        },
        {
          "document_id": "Od4mX9ZaHr8R4dYwF0Qk",
          "title": "Tax Declaration Form",
          "source_type": "link",
          "file_key": null,
          "file_name": null,
          "content_type": null,
          "size_bytes": null,
          "url": "https://docs.example.com/tax-form",
          "download_url": null,
          "download_url_expires_at": null,
          "created_at": "2026-09-11T12:00:00.000Z"
        }
      ],
      "created_at": "2026-09-11T12:00:00.000Z",
      "updated_at": "2026-09-11T12:00:00.000Z"
    },
    "invitation_queued": null
  }
}
```

Errors:

| Status | Meaning |
|---|---|
| `401` | Missing or invalid Bearer token. |
| `403` | Email unverified or internal business KYB not approved. |
| `404` | Account has no role on the business. |
| `409` | Email or non-null employee ID already exists for this business. |
| `422` | Missing/invalid fields, invalid worker/entity combination, bad document metadata, cross-business file key, or object not uploaded. |

For a draft, the endpoint returns `201` with `Hire draft created.`. A submitted hire returns `Hire added.`. Both leave invitation fields null and return `invitation_queued: null`.

## Update or submit a hire

### `PATCH /v1/business/:business_id/hires/:hire_id`

Partially updates a draft or any submitted hire that has not completed onboarding. Omitted fields retain their current values. Explicit `null` clears nullable fields. Supplying `documents` replaces all contractor document references, while supplying `onboarding_documents` replaces all employee onboarding documents. Omit either collection to preserve it; send `[]` to clear it.

To finalize a draft, send `status: "submitted"` together with any remaining fields. The merged hire must satisfy every submitted-hire requirement and retains the same `hire_id`. Finalization does not send an invitation.

Example draft update and finalization:

```json
{
  "status": "submitted",
  "worker_type": "employee",
  "employment_entity": "business",
  "full_name": "Ada Lovelace",
  "email": "ada@example.com",
  "phone": "+14165550123",
  "country": "CA",
  "job_title": "Backend Engineer",
  "employment_type": "full_time",
  "work_type": "hybrid",
  "start_date": "2026-10-01",
  "compensation": {
    "amount": "120000.50",
    "currency": "CAD",
    "pay_frequency": "monthly"
  }
}
```

Response `200`:

```json
{
  "status": "success",
  "message": "Hire submitted.",
  "data": {
    "hire": {
      "hire_id": "Hr8R4dYwF0QkLp2mX9Za",
      "business_id": "BIZ_a1b2",
      "status": "submitted",
      "worker_type": "employee",
      "employment_entity": "business",
      "category": "direct_employee",
      "full_name": "Ada Lovelace",
      "email": "ada@example.com",
      "phone": "+14165550123",
      "country": "CA",
      "state_province": null,
      "city": null,
      "job_title": "Backend Engineer",
      "department": null,
      "manager_name": null,
      "employee_id": null,
      "job_description": null,
      "employment_type": "full_time",
      "work_type": "hybrid",
      "start_date": "2026-10-01",
      "end_date": null,
      "working_hours_per_week": null,
      "working_days": [],
      "daily_start_time": null,
      "daily_end_time": null,
      "compensation": {
        "amount": "120000.5000",
        "currency": "CAD",
        "pay_frequency": "monthly",
        "rate_type": null,
        "signup_bonus": null,
        "allowances": [],
        "time_off": null,
        "termination_notice_days": null,
        "probation_period_days": null,
        "payment_terms": null
      },
      "onboarding_completed": false,
      "onboarding_completed_at": null,
      "invited_at": null,
      "invitation_expires_at": null,
      "invitation_queued_at": null,
      "documents": [],
      "created_at": "2026-09-11T12:00:00.000Z",
      "updated_at": "2026-09-11T12:30:00.000Z"
    },
    "invitation_queued": null
  }
}
```

The message is `Hire updated.` for a normal edit and `Hire submitted.` when a draft is finalized. Submitted hires cannot return to draft, completed hires return `409`, and cross-business IDs return `404`. A submitted hire remains editable until onboarding is complete, including after its invitation is queued.

## Send the onboarding invitation

### `POST /v1/business/:business_id/hires/:hire_id/invitation`

Queues the seven-day onboarding invitation for a complete submitted hire. The endpoint accepts no request body.

Response `200`:

```json
{
  "status": "success",
  "message": "Hire invitation queued.",
  "data": {
    "hire": {
      "hire_id": "Hr8R4dYwF0QkLp2mX9Za",
      "business_id": "BIZ_a1b2",
      "status": "submitted",
      "worker_type": "employee",
      "employment_entity": "business",
      "category": "direct_employee",
      "full_name": "Ada Lovelace",
      "email": "ada@example.com",
      "phone": "+14165550123",
      "country": "CA",
      "state_province": null,
      "city": null,
      "job_title": "Backend Engineer",
      "department": null,
      "manager_name": null,
      "employee_id": null,
      "job_description": null,
      "employment_type": "full_time",
      "work_type": "hybrid",
      "start_date": "2026-10-01",
      "end_date": null,
      "working_hours_per_week": null,
      "working_days": [],
      "daily_start_time": null,
      "daily_end_time": null,
      "compensation": {
        "amount": "120000.5000",
        "currency": "CAD",
        "pay_frequency": "monthly",
        "rate_type": null,
        "signup_bonus": null,
        "allowances": [],
        "time_off": null,
        "termination_notice_days": null,
        "probation_period_days": null,
        "payment_terms": null
      },
      "onboarding_completed": false,
      "onboarding_completed_at": null,
      "invited_at": "2026-09-11T13:00:00.000Z",
      "invitation_expires_at": "2026-09-18T13:00:00.000Z",
      "invitation_queued_at": "2026-09-11T13:00:00.000Z",
      "documents": [],
      "created_at": "2026-09-11T12:00:00.000Z",
      "updated_at": "2026-09-11T13:00:00.000Z"
    },
    "invitation_queued": true
  }
}
```

Raw invitation tokens are never returned.

Errors: `404` for a missing or cross-business hire; `409` for a draft, completed hire, or hire whose invitation was already queued; `503` with `Something went wrong.` when Redis queueing fails. Queue failure rolls back the invitation fields so the request can be retried.

## List and filter hires

### `GET /v1/business/:business_id/hires`

Query parameters:

| Name | Type | Required | Allowed / behavior |
|---|---|---:|---|
| `category` | string | No | `direct_employee`, `global_employee`, `contractor`; omit for all. |
| `status` | string | No | `draft`, `submitted`; omit for both. |
| `onboarding_completed` | string boolean | No | Exactly `true` or `false`; omit for both. |
| `search` | string | No | Up to 100 chars; searches name, email, job title, and employee ID. |
| `page` | positive integer | No | Default `1`; invalid input falls back to `1`. |
| `limit` | positive integer | No | Default `20`, maximum `100`; invalid input falls back to `20`. |

Examples:

```http
GET /v1/business/BIZ_a1b2/hires?category=direct_employee
GET /v1/business/BIZ_a1b2/hires?status=draft
GET /v1/business/BIZ_a1b2/hires?onboarding_completed=true
GET /v1/business/BIZ_a1b2/hires?onboarding_completed=false
GET /v1/business/BIZ_a1b2/hires?search=backend
GET /v1/business/BIZ_a1b2/hires?category=global_employee&onboarding_completed=false&page=2&limit=10
```

Rows are sorted newest first. Counts always describe the complete business roster and do not change with result filters.

Response `200`:

```json
{
  "status": "success",
  "message": "Hires retrieved.",
  "data": {
    "hires": [{
      "hire_id": "Hr8R4dYwF0QkLp2mX9Za",
      "business_id": "BIZ_a1b2",
      "status": "submitted",
      "worker_type": "employee",
      "employment_entity": "rolla",
      "category": "global_employee",
      "full_name": "Kwame Mensah",
      "email": "kwame@example.com",
      "phone": "+233201234567",
      "country": "GH",
      "state_province": null,
      "city": null,
      "job_title": "Customer Success Manager",
      "department": null,
      "manager_name": null,
      "employee_id": null,
      "job_description": "Support global business customers.",
      "employment_type": "full_time",
      "work_type": "remote",
      "start_date": "2026-10-15",
      "end_date": null,
      "working_hours_per_week": null,
      "working_days": [],
      "daily_start_time": null,
      "daily_end_time": null,
      "compensation": { "amount": "48000.0000", "currency": "USD", "pay_frequency": "monthly", "rate_type": null, "signup_bonus": null, "allowances": [], "time_off": null, "termination_notice_days": null, "probation_period_days": null, "payment_terms": null },
      "onboarding_completed": false,
      "onboarding_completed_at": null,
      "invited_at": "2026-09-11T12:00:00.000Z",
      "invitation_expires_at": "2026-09-18T12:00:00.000Z",
      "invitation_queued_at": "2026-09-11T12:00:00.000Z",
      "documents": [],
      "created_at": "2026-09-11T12:00:00.000Z",
      "updated_at": "2026-09-11T12:00:00.000Z"
    }],
    "counts": {
      "all": 9,
      "direct_employee": 4,
      "global_employee": 3,
      "contractor": 2,
      "onboarding_completed": 5,
      "onboarding_incomplete": 4,
      "draft": 2,
      "submitted": 7
    },
    "pagination": { "page": 1, "limit": 20, "total": 1, "pages": 1 }
  }
}
```

Errors: `401`, `403`, `404`; `422` invalid status/category, non-strict onboarding boolean, or oversized/non-string search.

## Get hire detail

### `GET /v1/business/:business_id/hires/:hire_id`

Path parameters:

| Name | Type | Required | Notes |
|---|---|---:|---|
| `business_id` | string | Yes | Business public ID. |
| `hire_id` | string | Yes | Hire public ID. |

The `hire` object has the complete shape shown in the create response. Contractor documents and uploaded employee onboarding documents additionally receive 15-minute private download URLs. Linked onboarding documents return their HTTPS `url` unchanged. Roster-list responses omit `onboarding_documents`.

Response `200` (contractor document excerpt; all other hire fields are present):

```json
{
  "status": "success",
  "message": "Hire retrieved.",
  "data": {
    "hire": {
      "hire_id": "Ct4R4dYwF0QkLp2mX9Za",
      "business_id": "BIZ_a1b2",
      "status": "submitted",
      "worker_type": "contractor",
      "employment_entity": null,
      "category": "contractor",
      "full_name": "Lin Chen",
      "email": "lin@example.com",
      "phone": "+442079460123",
      "country": "GB",
      "state_province": null,
      "city": null,
      "job_title": "Product Consultant",
      "department": null,
      "manager_name": null,
      "employee_id": null,
      "job_description": "Advise the product and operations teams.",
      "employment_type": null,
      "work_type": null,
      "start_date": "2026-10-01",
      "end_date": "2027-03-31",
      "working_hours_per_week": null,
      "working_days": [],
      "daily_start_time": null,
      "daily_end_time": null,
      "compensation": {
        "amount": "850.2500",
        "currency": "GBP",
        "pay_frequency": "monthly",
        "rate_type": "daily",
        "signup_bonus": null,
        "allowances": [],
        "time_off": null,
        "termination_notice_days": null,
        "probation_period_days": null,
        "payment_terms": { "payment_due": "Net 15", "first_payment_date": "2026-10-15", "first_payment_type": "custom", "first_payment_amount": "4250" }
      },
      "onboarding_completed": false,
      "onboarding_completed_at": null,
      "invited_at": "2026-09-11T12:00:00.000Z",
      "invitation_expires_at": "2026-09-18T12:00:00.000Z",
      "documents": [{
        "document_id": "Dc2mX9ZaHr8R4dYwF0Qk",
        "category": "contract_agreement",
        "file_key": "business-hires/BIZ_a1b2/documents/08fb51ce-9880-424c-8758-6d8f646ecab8.pdf",
        "file_name": "signed-contract.pdf",
        "content_type": "application/pdf",
        "size_bytes": 204800,
        "download_url": "https://private-r2.example.com/download-signed-url",
        "download_url_expires_at": "2026-09-11T12:15:00.000Z",
        "created_at": "2026-09-11T12:00:00.000Z"
      }],
      "created_at": "2026-09-11T12:00:00.000Z",
      "updated_at": "2026-09-11T12:00:00.000Z"
    }
  }
}
```

Errors: `401`, `403`, `404` (including a missing or cross-business hire), `500`/`503` if private download signing is unavailable.

## Onboarding state in phase 1

Every draft or submitted hire begins with `onboarding_completed_at = null` and therefore `onboarding_completed = false`. Drafts are included in the default list and in incomplete-onboarding counts. A future onboarding flow will set the timestamp. This API intentionally exposes no completion mutation endpoint in phase 1.
