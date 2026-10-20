import { useFormContext, useWatch } from "react-hook-form";
import { type ReactNode, useState } from "react";
import { Country, State } from "country-state-city";
import {
  PAY_FREQUENCIES,
  type EmployeeCompanyFullType,
} from "@/utils/lib/form-validation/employee-company-validation";

type Row = [string, ReactNode, string?, ReactNode?];

function DocumentSection({
  title,
  rows,
  pink = false,
}: {
  title: string;
  rows: Row[];
  pink?: boolean;
}) {
  return (
    <section className="mt-[1.7cqw]">
      <h3
        className={`rounded-full py-[0.7cqw] text-center text-[1.3cqw] leading-[1.3] font-normal text-white ${pink ? "bg-[#D94F8E]" : "bg-[#3C329D]"}`}
      >
        {title}
      </h3>
      {rows.map(([label, value, secondLabel, secondValue]) => (
        <table
          key={label}
          className="w-full table-fixed border-collapse text-[1.3cqw] leading-[1.4]"
        >
          <colgroup>
            {secondLabel ? (
              <>
                <col className="w-[23%]" />
                <col className="w-[27%]" />
                <col className="w-[23%]" />
                <col className="w-[27%]" />
              </>
            ) : (
              <>
                <col className="w-[46%]" />
                <col className="w-[54%]" />
              </>
            )}
          </colgroup>
          <tbody>
            <tr
              className={`border-b border-[#68676D] ${label === "Employee Name" ? "italic" : ""}`}
            >
              <th
                scope="row"
                className="px-[0.5cqw] py-[1.3cqw] text-left font-normal"
              >
                {label}
              </th>
              <td
                className={`bg-[#F3F2F9] px-[0.5cqw] break-words ${label === "Additional Services" ? "py-[0.7cqw]" : "py-[1.3cqw]"}`}
              >
                {value || "N/A"}
              </td>
              {secondLabel && (
                <>
                  <th
                    scope="row"
                    className="border-l border-[#68676D] px-[0.5cqw] py-[1.3cqw] text-left font-normal"
                  >
                    {secondLabel}
                  </th>
                  <td className="bg-[#F3F2F9] px-[0.5cqw] py-[1.3cqw] break-words">
                    {secondValue || "N/A"}
                  </td>
                </>
              )}
            </tr>
          </tbody>
        </table>
      ))}
    </section>
  );
}

export default function ServiceEngagementAddendum({
  companyName,
}: {
  companyName?: string;
}) {
  const { control } = useFormContext<EmployeeCompanyFullType>();
  const data = useWatch({ control });
  const [documentDate] = useState(() =>
    new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
  );
  const country =
    Country.getCountryByCode(data.country ?? "")?.name ?? data.country;
  const province =
    State.getStateByCodeAndCountry(data.state ?? "", data.country ?? "")
      ?.name ?? data.state;
  const money = (value?: string) =>
    value ? `${value} ${data.salary_currency ?? ""}`.trim() : undefined;
  const annualSalary = Number(data.annual_salary?.replace(/,/g, ""));
  const monthlySalary =
    Number.isFinite(annualSalary) && annualSalary > 0
      ? new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
          annualSalary / 12,
        )
      : undefined;
  const days = (value?: string) => (value ? `${value} Days` : undefined);
  const startDate =
    data.start_date && /^\d{4}-\d{2}-\d{2}$/.test(data.start_date)
      ? new Date(`${data.start_date}T00:00:00`).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      : data.start_date;
  const allowances = [
    ...(data.fixed_allowances ?? []),
    ...(data.additional_allowances ?? []),
  ]
    .filter((item) => !item.frequency || item.frequency === "monthly")
    .map((item) => [item.name, money(item.amount)].filter(Boolean).join(": "))
    .join("; ");

  return (
    <div className="@container w-full">
      <article
        aria-label="Service Engagement Addendum"
        className="relative flex min-h-[141.4cqw] flex-col bg-white px-[6.2cqw] pt-[6.6cqw] font-[Arial,sans-serif] text-[#1D1C27] shadow-md"
      >
        <header className="mb-[2.5cqw] flex items-center gap-[1.8cqw]">
          <img
            src="/assets/Logo 1.svg"
            alt="Rolla"
            className="w-[12.7cqw] shrink-0"
          />
          <h2 className="border-l border-[#8B83A4] py-[1.7cqw] pl-[1.8cqw] text-[2.8cqw] leading-tight font-bold whitespace-nowrap">
            <span className="text-[#3C329D]">SERVICE ENGAGEMENT</span>{" "}
            <span className="text-[#414047]">ADDENDUM</span>
          </h2>
        </header>
        <div className="space-y-[2.3cqw] text-[1.3cqw] leading-normal">
          <p className="font-semibold">
            Country of employment:{" "}
            {[country, province].filter(Boolean).join(" - ") || "—"}
          </p>
          <p className="font-semibold text-[#181721]">ADDENDUM No. 1</p>
          <p>
            To master services agreement between Rolla Limited and{" "}
            {companyName || "—"}
          </p>
          <p>Dated: {documentDate}</p>
        </div>
        <DocumentSection
          title="ENGAGEMENT DETAILS AND EMPLOYEE PARTICULARS"
          rows={[
            ["Employee Name", data.full_name],
            ["Job Title", data.job_title],
            ["Start Date", startDate, "End Date", undefined],
            [
              "Nationality",
              data.nationality,
              "Probationary Period",
              days(data.probation_period),
            ],
            [
              "Annual Leave Days",
              days(data.annual_leave),
              "Sick Leave",
              days(data.sick_leave),
            ],
            ["Carry Over Leave Days", undefined],
          ]}
        />
        <DocumentSection
          title="COMPENSATION DETAILS"
          pink
          rows={[
            [
              data.compensation_type === "hourly"
                ? "Hourly Rate"
                : "Gross Base Salary Per Month",
              money(
                data.compensation_type === "hourly"
                  ? data.hourly_rate
                  : monthlySalary,
              ),
              "Salary Frequency",
              <>
                {PAY_FREQUENCIES.find(
                  (item) => item.value === data.pay_frequency,
                )?.label ??
                  data.pay_frequency ??
                  "N/A"}
                <sup>1</sup>
              </>,
            ],
            [
              "First Salary Payment Date",
              undefined,
              "Salary Payment Date",
              <>
                N/A<sup>1</sup>
              </>,
            ],
            [
              "Sign-On Bonus",
              <>
                {data.sign_up_bonus_enabled
                  ? money(data.sign_up_bonus_amount) || "N/A"
                  : "N/A"}
                <sup>2</sup>
              </>,
              "Bonus / Incentive Structure",
              undefined,
            ],
            [
              "Commission Structure",
              data.compensation_type === "commissions_only"
                ? "Commissions only"
                : undefined,
              "Monthly Allowance",
              <>
                {allowances || "N/A"}
                <sup>3</sup>
              </>,
            ],
          ]}
        />
        <DocumentSection
          title="EMPLOYEE BENEFITS & ADDITIONAL SERVICES"
          rows={[
            [
              "Medical Insurance Benefit",
              data.deductions
                ?.filter((item) => item.category === "Health insurance")
                .map((item) => item.description)
                .join(", "),
              "Pension Benefit",
              data.deductions
                ?.filter((item) => item.category === "Retirement plan")
                .map((item) => item.description)
                .join(", "),
            ],
            ["Other Employee Benefits", undefined],
            [
              "Additional Services",
              <div className="leading-[1.45]">
                <p>
                  310 USD (Federal Insurance Contributions Act (FICA) - OASDI){" "}
                  <sup>3</sup>
                </p>
                <p>
                  73 USD (Federal Insurance Contributions Act (FICA) - Medicare)
                </p>
                <p>
                  30 USD (Futa Federal Unemployment) <sup>3</sup>
                </p>
                <p>
                  26 USD (Workers Compensation Insurance) <sup>3</sup>
                </p>
                <p>
                  100 USD (State Unemployment Insurance (SUI)) <sup>3</sup>
                </p>
              </div>,
            ],
          ]}
        />
        <div className="mt-[1.2cqw] space-y-[0.8cqw] text-[1cqw] leading-[1.5] font-bold italic">
          <p>
            <sup>1</sup> Salary Payment Date and Frequency may be adjusted
            before the Employee’s start date, subject to local practices or
            requirements.
          </p>
          <p>
            <sup>2</sup> Once-off costs - billed in the first invoice.
          </p>
          <p>
            <sup>3</sup> Monthly costs - billed monthly.
          </p>
          <p>
            <sup>4</sup> Annual costs - billed annually at the start of the
            year.
          </p>
        </div>
        <div className="min-h-[17cqw] flex-1" />
        <footer className="-mx-[6.2cqw] flex items-center gap-[1.6cqw] bg-[#F3F2F9] px-[6.2cqw] py-[1.7cqw] text-[1.1cqw]">
          <span className="font-bold">rolla.com</span>
          <span className="border-l border-[#85838B] py-[0.7cqw] pl-[1.4cqw]">
            Strictly private and confidential
          </span>
          <img
            src="/assets/Logo 1.svg"
            alt="Rolla"
            className="ml-auto w-[7.5cqw]"
          />
        </footer>
      </article>
    </div>
  );
}
