import { useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import Modal from "@/components/shared/modal";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import Textarea from "@/components/shared/form/textarea";
import { hiringService } from "@/api/services/hiring.service";
import {
  getErrorMessage,
  getServerValidationErrors,
} from "@/utils/lib/error-utils";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type {
  AllowanceInput,
  DeductionInput,
  Hire,
  MetadataOption,
  UpdateHireRequest,
} from "@/utils/lib/types/hiring.types";
import {
  selectOptions,
  useHiringMetadata,
} from "../../hooks/hiring-form-context";
import { getHireRateLabel } from "../../common/hire-display";
import { formatDecimalForForm } from "@/utils/lib/hiring-form-utils";
import CompensationEntries from "./compensation-entries";
import { localDate } from "@/utils/lib/dates";

interface Field {
  key: string;
  label: string;
  type?: string;
  options?: MetadataOption[];
  nullable?: boolean;
}
// Money fields show thousands separators while typing; the value the dialog
// keeps (and sends) stays the bare number.
const MONEY_FIELDS = new Set(["amount", "signup_bonus"]);
export default function EditJobDialog({
  hire,
  section,
  latestEffectiveDate,
  onClose,
  onUpdate,
}: {
  hire: Hire;
  section: "employment" | "compensation";
  /** The open invoice cycle's last day: a rate change can't start later. */
  latestEffectiveDate?: string;
  onClose: () => void;
  onUpdate: (hire: Hire) => void;
}) {
  const metadata = useHiringMetadata();
  const businessId = useSelector(selectBusinessId) as string;
  const definitions: Field[] =
    section === "employment"
      ? [
          { key: "job_title", label: "Job Title" },
          { key: "department", label: "Department", nullable: true },
          { key: "manager_name", label: "Manager", nullable: true },
          { key: "employee_id", label: "Employee ID", nullable: true },
          {
            key: "job_description",
            label: "Job Description",
            type: "textarea",
            nullable: true,
          },
          {
            key: "employment_type",
            label: "Employment Type",
            options: metadata.employment_types,
          },
          {
            key: "work_type",
            label: "Work Type",
            options: metadata.work_types,
          },
          { key: "end_date", label: "End Date", type: "date", nullable: true },
          {
            key: "expected_completion_date",
            label: "Expected Completion Date",
            type: "date",
            nullable: true,
          },
          { key: "project_name", label: "Project Name", nullable: true },
          {
            key: "working_hours_per_week",
            label: "Working Hours per Week",
            type: "number",
            nullable: true,
          },
          { key: "working_days", label: "Work Days", type: "weekdays" },
          {
            key: "daily_start_time",
            label: "Daily Start Time",
            type: "time",
            nullable: true,
          },
          {
            key: "daily_end_time",
            label: "Daily End Time",
            type: "time",
            nullable: true,
          },
        ]
      : [
          { key: "amount", label: "Pay Rate", type: "number" },
          { key: "currency", label: "Currency", options: metadata.currencies },
          {
            key: "pay_frequency",
            label: "Pay Frequency",
            options: metadata.pay_frequencies,
          },
          ...(hire.worker_type === "employee"
            ? [
                {
                  key: "type",
                  label: "Compensation Type",
                  options: metadata.compensation_types,
                },
                {
                  key: "signup_bonus",
                  label: "Sign Up Bonus",
                  type: "number",
                  nullable: true,
                },
                {
                  key: "probation_period_days",
                  label: "Probation Period (days)",
                  type: "number",
                  nullable: true,
                },
                {
                  key: "time_off.policy_type",
                  label: "Leave Policy",
                  options: metadata.time_off_policy_types,
                },
                ...metadata.leave_types
                  .filter((option) =>
                    [
                      "annual",
                      "sick",
                      "personal",
                      "maternity",
                      "paternity",
                      "parental",
                    ].includes(option.key),
                  )
                  .map((option) => ({
                    key: `time_off.${option.key}_leave_days`,
                    label: `${option.label} Leave (days)`,
                    type: "number",
                    nullable: true,
                  })),
              ]
            : [
                {
                  key: "contract_type",
                  label: "Contract Type",
                  options: metadata.contract_types,
                },
              ]),
          {
            key: "termination_notice_days",
            label: "Termination Notice (days)",
            type: "number",
            nullable: true,
          },
        ];
  const fields = definitions.filter(
    (field) =>
      metadata.active_editable_fields.includes(
        section === "compensation" ? "compensation" : field.key,
      ) &&
      (hire.worker_type === "employee" ||
        !["employee_id", "employment_type", "work_type"].includes(field.key)) &&
      (hire.worker_type === "contractor" ||
        !["project_name", "expected_completion_date"].includes(field.key)),
  );
  const source = (section === "employment"
    ? {
        ...hire,
        project_name: hire.engagement?.project_name,
        expected_completion_date: hire.engagement?.expected_completion_date,
        daily_start_time: hire.daily_start_time?.slice(0, 5),
        daily_end_time: hire.daily_end_time?.slice(0, 5),
        end_date: hire.end_date?.slice(0, 10),
      }
    : {
        ...hire.compensation,
        // "10000.0000" from the API reads as "10000" in the input.
        amount: formatDecimalForForm(hire.compensation?.amount),
        signup_bonus: formatDecimalForForm(hire.compensation?.signup_bonus),
        ...Object.fromEntries(
          Object.entries(hire.compensation?.time_off ?? {}).map(
            ([key, value]) => [`time_off.${key}`, value],
          ),
        ),
      }) as unknown as Record<string, unknown>;
  // Strip the API's padded zeros once here, not on every render of the
  // inputs, so a trailing "." or "0" can still be typed. The same lists are
  // the baseline for change detection below.
  const initialAllowances = useMemo(
    (): AllowanceInput[] =>
      (hire.compensation?.allowances ?? []).map((item) => ({
        ...item,
        amount: formatDecimalForForm(item.amount),
      })),
    [hire.compensation?.allowances],
  );
  const initialDeductions = useMemo(
    (): DeductionInput[] =>
      (hire.compensation?.deductions ?? []).map((item) => ({
        ...item,
        employee_amount:
          item.employee_amount == null
            ? item.employee_amount
            : formatDecimalForForm(item.employee_amount),
        employer_amount:
          item.employer_amount == null
            ? item.employer_amount
            : formatDecimalForForm(item.employer_amount),
      })),
    [hire.compensation?.deductions],
  );
  const [allowances, setAllowances] = useState(initialAllowances);
  const [deductions, setDeductions] = useState(initialDeductions);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map((field) => [
        field.key,
        Array.isArray(source[field.key])
          ? (source[field.key] as string[]).join(",")
          : String(source[field.key] ?? ""),
      ]),
    ),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  // A new amount for an active fixed-rate contractor starts on a date, which
  // reprices the open invoice cycle from that day.
  const datedRateChange =
    section === "compensation" &&
    hire.worker_type === "contractor" &&
    hire.status === "active" &&
    values.contract_type === "fixed_rate" &&
    values.amount !== String(source.amount ?? "");
  const [effectiveFrom, setEffectiveFrom] = useState(() => localDate());
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  function change(key: string, value: string) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: "" }));
    setError("");
  }
  async function save() {
    if (writing.current) return;
    const changes: Record<string, unknown> = {};
    for (const field of fields) {
      const original = Array.isArray(source[field.key])
        ? (source[field.key] as string[]).join(",")
        : String(source[field.key] ?? "");
      if (values[field.key] === original) continue;
      const value = values[field.key].trim();
      changes[field.key] =
        field.type === "weekdays"
          ? value
            ? value.split(",")
            : []
          : !value && field.nullable
            ? null
            : (field.type === "number" && section === "employment") ||
                field.key.endsWith("_days")
              ? Number(value)
              : value;
    }
    if (section === "compensation" && hire.worker_type === "employee") {
      const leaveChanges = Object.fromEntries(
        Object.entries(changes)
          .filter(([key]) => key.startsWith("time_off."))
          .map(([key, value]) => [key.slice("time_off.".length), value]),
      );
      for (const field of Object.keys(changes))
        if (field.startsWith("time_off.")) delete changes[field];
      if (Object.keys(leaveChanges).length)
        changes.time_off = { ...hire.compensation?.time_off, ...leaveChanges };
      if (JSON.stringify(allowances) !== JSON.stringify(initialAllowances))
        changes.allowances = allowances;
      if (JSON.stringify(deductions) !== JSON.stringify(initialDeductions))
        changes.deductions = deductions;
    }
    if (!Object.keys(changes).length) {
      onClose();
      return;
    }
    if (datedRateChange) {
      if (!effectiveFrom) {
        setErrors({ effective_from: "Choose the date the new rate starts" });
        return;
      }
      if (latestEffectiveDate && effectiveFrom > latestEffectiveDate) {
        setErrors({
          effective_from: `Choose a date on or before ${new Date(
            `${latestEffectiveDate}T12:00:00`,
          ).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}, the end of the current cycle`,
        });
        return;
      }
      changes.effective_from = effectiveFrom;
    }
    writing.current = true;
    setBusy(true);
    setError("");
    setErrors({});
    try {
      const payload =
        section === "compensation" ? { compensation: changes } : changes;
      const response = await hiringService.updateHire(
        hire.hire_id,
        payload as UpdateHireRequest,
        businessId,
      );
      onUpdate(response.data.data.hire);
      onClose();
    } catch (failure) {
      setErrors(
        Object.fromEntries(
          Object.entries(getServerValidationErrors(failure)).map(
            ([key, message]) => [key.replace(/^compensation\./, ""), message],
          ),
        ),
      );
      setError(getErrorMessage(failure));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  return (
    <Modal
      isOpen
      onClose={() => {
        if (!busy) onClose();
      }}
      closeOnOutsideClick={!busy}
      className="max-w-[600px] p-6"
    >
      <form
        aria-label={`Edit ${section} details`}
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <h2 className="body-lg-semibold">
          Edit {section === "employment" ? "Employment" : "Compensation"}{" "}
          Details
        </h2>
        <fieldset
          disabled={busy}
          className="grid max-h-[60vh] grid-cols-1 gap-5 overflow-y-auto pr-2 sm:grid-cols-2"
        >
          {fields.map((field) =>
            field.type === "weekdays" ? (
              <div key={field.key} className="sm:col-span-2">
                <p className="mb-2 body-sm-medium">Work Days</p>
                <div className="flex flex-wrap gap-3">
                  {metadata.weekdays.map((day) => (
                    <label
                      key={day.key}
                      className="flex items-center gap-2 body-sm"
                    >
                      <input
                        type="checkbox"
                        checked={values.working_days
                          .split(",")
                          .includes(day.key)}
                        onChange={(event) => {
                          const selected = values.working_days
                            .split(",")
                            .filter(Boolean);
                          change(
                            "working_days",
                            event.target.checked
                              ? [...selected, day.key].join(",")
                              : selected
                                  .filter((key) => key !== day.key)
                                  .join(","),
                          );
                        }}
                      />
                      {day.label}
                    </label>
                  ))}
                </div>
                {errors[field.key] && (
                  <p className="body-xs text-red-500">{errors[field.key]}</p>
                )}
              </div>
            ) : field.options ? (
              <Select
                key={field.key}
                name={field.key}
                label={field.label}
                value={values[field.key]}
                options={selectOptions(field.options)}
                errorMessage={errors[field.key]}
                onChange={(event) => change(field.key, event.target.value)}
              />
            ) : field.type === "textarea" ? (
              <Textarea
                key={field.key}
                name={field.key}
                label={field.label}
                value={values[field.key]}
                errorMessage={errors[field.key]}
                onChange={(event) => change(field.key, event.target.value)}
              />
            ) : (
              <Input
                key={field.key}
                name={field.key}
                label={
                  field.key === "amount"
                    ? getHireRateLabel(hire.worker_type, values)
                    : field.label
                }
                type={field.type ?? "text"}
                min={field.type === "number" ? 0 : undefined}
                step={field.type === "number" ? "any" : undefined}
                {...(MONEY_FIELDS.has(field.key) && {
                  amount: true,
                  maxDecimals: 4,
                  inputMode: "decimal" as const,
                })}
                value={values[field.key]}
                errorMessage={errors[field.key]}
                onChange={(event) => change(field.key, event.target.value)}
              />
            ),
          )}
          {datedRateChange && (
            <Input
              name="effective_from"
              label="Effective From"
              type="date"
              max={latestEffectiveDate}
              value={effectiveFrom}
              errorMessage={errors.effective_from}
              helperText="The open invoice uses the new rate from this day. A date inside the current cycle splits it into two prorated lines."
              onChange={(event) => {
                setEffectiveFrom(event.target.value);
                setErrors((previous) => ({ ...previous, effective_from: "" }));
              }}
            />
          )}
          {section === "compensation" &&
            hire.worker_type === "employee" &&
            fields.length > 0 && (
              <CompensationEntries
                allowances={allowances}
                deductions={deductions}
                onAllowances={(values) => {
                  setAllowances(values);
                  setError("");
                }}
                onDeductions={(values) => {
                  setDeductions(values);
                  setError("");
                }}
              />
            )}
        </fieldset>
        {error && (
          <p role="alert" className="body-sm text-red-500">
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" color="WHITE" disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || !fields.length}>
            {busy ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
