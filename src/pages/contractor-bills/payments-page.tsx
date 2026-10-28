import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import { FilterIcon, SearchIcon } from "@/components/shared/icons";
import BillStats from "./bill-stats";
import PaymentsTable from "./payments-table";
import { useBills } from "./bills-context";
import { BackButton, BillPanel, Status } from "./components";
import { date, dollars } from "./formatters";
import { billsRoutes } from "./routes";

export default function BillsPayments() {
  const { payments } = useBills();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [filter, setFilter] = useState(false);
  const filtered = payments.filter(
    (payment) =>
      payment.contractor.toLowerCase().includes(search.trim().toLowerCase()) &&
      (!status || payment.status === status),
  );
  return (
    <div className="space-y-6">
      <BillStats payments />
      <BillPanel className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2 className="body-sm-medium">Payment Due</h2>
          <p className="my-3 h6">3 Invoices</p>
          <p className="body-xs text-(--color-text-caption)">
            Please make all necessary changes to the invoice before April 20th
            Cut off period
          </p>
        </div>
        <Button
          size="SMALL"
          className="min-w-32"
          onClick={() => navigate(billsRoutes.pay)}
        >
          Pay
        </Button>
      </BillPanel>
      <BillPanel>
        <h2 className="mb-5 body-sm-medium">Payments</h2>
        <div className="mb-6 flex flex-wrap items-center gap-6">
          <div className="w-full max-w-[360px]">
            <Input
              name="payment_search"
              aria-label="Search pay run"
              placeholder="Search pay run"
              icon={<SearchIcon />}
              iconClassName="left-3 pointer-events-none [&_svg]:size-4"
              className="h-9 py-0 pl-9 pr-3 body-xs"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="relative">
            <Button
              size="SMALL"
              color="WHITE"
              variant="SECONDARY"
              className="h-9 gap-2 px-3 py-0 body-xs [&_svg]:size-4"
              icon={<FilterIcon />}
              aria-expanded={filter}
              aria-controls="bill-payment-filter"
              onClick={() => setFilter(!filter)}
            >
              Filter
            </Button>
            {filter && (
              <div
                id="bill-payment-filter"
                className="absolute left-0 top-full z-20 mt-2 w-44 rounded border border-(--color-primary) bg-(--color-surface-primary) p-2 shadow-lg"
              >
                <Select
                  name="payment_status"
                  aria-label="Payment status"
                  placeholder="All Status"
                  options={["", "Pending", "Failed", "Completed"].map(
                    (value) => ({
                      label: value || "All Status",
                      value,
                    }),
                  )}
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                />
              </div>
            )}
          </div>
        </div>
        <PaymentsTable payments={filtered} />
        {!filtered.length && (
          <p className="py-8 text-center text-(--color-text-caption)">
            No payments found
          </p>
        )}
      </BillPanel>
    </div>
  );
}

export function BillPaymentDetails() {
  const { id } = useParams();
  const { payments } = useBills();
  const navigate = useNavigate();
  const payment = payments.find((value) => value.id === id);
  return (
    <>
      <BackButton onClick={() => navigate(billsRoutes.payments)} />
      {payment ? (
        <BillPanel className="mx-auto max-w-[960px]">
          <div className="flex items-center justify-between border-b border-(--color-secondary) pb-5">
            <h1 className="body-md-medium">Payment details</h1>
            <span
              className={
                payment.status === "Completed"
                  ? "rounded bg-(--color-surface-success) px-3 py-1 body-xs"
                  : "body-xs"
              }
            >
              <span className="inline-flex items-center gap-2">
                {payment.status === "Completed" && (
                  <svg
                    width="13"
                    height="10"
                    viewBox="0 0 13 10"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M11.5655 0.900391L4.2329 8.23319L0.899902 4.9001"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      stroke="#078900"
                    />
                  </svg>
                )}
                <Status
                  value={
                    payment.status === "Completed" ? "Paid" : payment.status
                  }
                />
              </span>
            </span>
          </div>
          <div className="flex items-center justify-between gap-6 border-b border-(--color-secondary) py-6">
            <div>
              <p className="body-xs text-(--color-text-caption)">Contractor</p>
              <p className="mt-2 body-lg-semibold">{payment.contractor}</p>
            </div>
            <div className="text-right">
              <p className="body-xs text-(--color-text-caption)">Amount paid</p>
              <p className="mt-2 body-lg-semibold text-(--color-text-active)">
                {dollars(payment.amount, 0)} {payment.currency}
              </p>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-1 gap-x-12 gap-y-6 sm:grid-cols-2">
            {[
              ["Invoice number", payment.invoiceId],
              ["Payment date", date(payment.date, "MMMM d, yyyy")],
              ["Payment method", payment.method],
              ["Transaction reference", payment.reference],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="body-xs text-(--color-text-caption)">{label}</dt>
                <dd className="mt-2 body-sm-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </BillPanel>
      ) : (
        <p>Payment not found</p>
      )}
    </>
  );
}
