import type {
  AllowanceInput,
  DeductionInput,
} from "@/utils/lib/types/hiring.types";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import { formatDecimalForForm } from "@/utils/lib/hiring-form-utils";
import {
  selectOptions,
  useHiringMetadata,
} from "../../hooks/hiring-form-context";

export default function CompensationEntries({
  allowances,
  deductions,
  onAllowances,
  onDeductions,
}: {
  allowances: AllowanceInput[];
  deductions: DeductionInput[];
  onAllowances: (values: AllowanceInput[]) => void;
  onDeductions: (values: DeductionInput[]) => void;
}) {
  const metadata = useHiringMetadata();
  return (
    <div className="space-y-6 sm:col-span-2">
      <section className="space-y-3">
        <h3 className="body-sm-medium">Allowances</h3>
        {allowances.map((item, index) => (
          <div
            key={index}
            className="grid grid-cols-1 gap-3 rounded border border-[#EEEEF4] p-3 sm:grid-cols-2"
          >
            <Select
              name={`allowance_${index}_type`}
              label="Allowance Type"
              required
              value={item.type}
              options={selectOptions(metadata.allowance_types)}
              onChange={(event) =>
                onAllowances(
                  allowances.map((entry, position) =>
                    position === index
                      ? { ...entry, type: event.target.value }
                      : entry,
                  ),
                )
              }
            />
            <Input
              name={`allowance_${index}_name`}
              label="Name"
              required
              value={item.name}
              onChange={(event) =>
                onAllowances(
                  allowances.map((entry, position) =>
                    position === index
                      ? { ...entry, name: event.target.value }
                      : entry,
                  ),
                )
              }
            />
            <Input
              name={`allowance_${index}_amount`}
              label="Amount"
              amount
              maxDecimals={4}
              inputMode="decimal"
              required
              value={formatDecimalForForm(item.amount)}
              onChange={(event) =>
                onAllowances(
                  allowances.map((entry, position) =>
                    position === index
                      ? { ...entry, amount: event.target.value }
                      : entry,
                  ),
                )
              }
            />
            <Select
              name={`allowance_${index}_frequency`}
              label="Frequency"
              required
              value={item.frequency}
              options={selectOptions(metadata.pay_frequencies)}
              onChange={(event) =>
                onAllowances(
                  allowances.map((entry, position) =>
                    position === index
                      ? { ...entry, frequency: event.target.value }
                      : entry,
                  ),
                )
              }
            />
            {(["effective_date", "end_date"] as const).map((key) => (
              <Input
                key={key}
                name={`allowance_${index}_${key}`}
                label={key === "effective_date" ? "Effective Date" : "End Date"}
                type="date"
                optional
                value={item[key]?.slice(0, 10) ?? ""}
                onChange={(event) =>
                  onAllowances(
                    allowances.map((entry, position) =>
                      position === index
                        ? { ...entry, [key]: event.target.value || null }
                        : entry,
                    ),
                  )
                }
              />
            ))}
            <button
              type="button"
              className="text-left body-sm text-red-500"
              onClick={() =>
                onAllowances(
                  allowances.filter((_, position) => position !== index),
                )
              }
            >
              Remove allowance
            </button>
          </div>
        ))}
        <button
          type="button"
          className="body-sm text-[#3C329D]"
          onClick={() =>
            onAllowances([
              ...allowances,
              { name: "", type: "", amount: "", frequency: "" },
            ])
          }
        >
          Add allowance
        </button>
      </section>
      <section className="space-y-3">
        <h3 className="body-sm-medium">Deductions</h3>
        {deductions.map((item, index) => (
          <div
            key={index}
            className="grid grid-cols-1 gap-3 rounded border border-[#EEEEF4] p-3 sm:grid-cols-2"
          >
            <Select
              name={`deduction_${index}_type`}
              label="Deduction Type"
              required
              value={item.type}
              options={selectOptions(metadata.deduction_types)}
              onChange={(event) =>
                onDeductions(
                  deductions.map((entry, position) =>
                    position === index
                      ? { ...entry, type: event.target.value }
                      : entry,
                  ),
                )
              }
            />
            {(
              [
                "name",
                "provider",
                "plan",
                "employee_amount",
                "employer_amount",
                "effective_date",
                "end_date",
              ] as const
            ).map((key) => (
              <Input
                key={key}
                name={`deduction_${index}_${key}`}
                label={
                  {
                    name: "Name",
                    provider: "Provider",
                    plan: "Plan",
                    employee_amount: "Employee Amount",
                    employer_amount: "Employer Amount",
                    effective_date: "Effective Date",
                    end_date: "End Date",
                  }[key]
                }
                required={key === "name"}
                type={
                  key.endsWith("_date")
                      ? "date"
                      : "text"
                }
                {...(key.endsWith("_amount") && {
                  amount: true,
                  maxDecimals: 4,
                  inputMode: "decimal" as const,
                })}
                value={
                  key.endsWith("_date")
                    ? (item[key]?.slice(0, 10) ?? "")
                    : key.endsWith("_amount")
                      ? formatDecimalForForm(item[key])
                      : (item[key] ?? "")
                }
                onChange={(event) =>
                  onDeductions(
                    deductions.map((entry, position) =>
                      position === index
                        ? {
                            ...entry,
                            [key]:
                              event.target.value ||
                              (key === "name" ? "" : null),
                          }
                        : entry,
                    ),
                  )
                }
              />
            ))}
            <button
              type="button"
              className="text-left body-sm text-red-500"
              onClick={() =>
                onDeductions(
                  deductions.filter((_, position) => position !== index),
                )
              }
            >
              Remove deduction
            </button>
          </div>
        ))}
        <button
          type="button"
          className="body-sm text-[#3C329D]"
          onClick={() => onDeductions([...deductions, { type: "", name: "" }])}
        >
          Add deduction
        </button>
      </section>
    </div>
  );
}
