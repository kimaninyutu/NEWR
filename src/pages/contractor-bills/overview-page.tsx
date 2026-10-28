import { Link, useNavigate } from "react-router";
import Button from "@/components/shared/form/button";
import BillStats from "./bill-stats";
import { BillPanel } from "./components";
import { dollars } from "./formatters";
import PaymentsTable from "./payments-table";
import { useBills } from "./bills-context";
import { billContractPath, billsRoutes } from "./routes";

export default function BillsOverview() {
  const { payments, contracts } = useBills();
  const navigate = useNavigate();
  return (
    <div className="space-y-6">
      <BillStats />
      <BillPanel className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2 className="mb-3 body-sm-medium">Upcoming payment</h2>
          <p className="body-xs text-(--color-text-caption)">Amount due</p>
          <p className="mt-1 h6">{dollars(200)}</p>
          <dl className="mt-3 grid gap-x-12 gap-y-3 sm:grid-cols-3">
            {[
              ["Invoice ID", "INV-2024-0420-01"],
              ["Contractor", "Alex Rivera"],
              ["Payment due date", "October 30, 2026"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="body-xs text-(--color-text-caption)">{label}</dt>
                <dd className="mt-1 body-sm">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Button
          size="SMALL"
          className="min-w-32"
          onClick={() => navigate(billsRoutes.pay)}
        >
          Pay
        </Button>
      </BillPanel>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(260px,1fr)]">
        <BillPanel>
          <h2 className="mb-5 body-sm-medium">Recent Transactions</h2>
          <PaymentsTable payments={payments} compact />
        </BillPanel>
        <BillPanel className="self-start">
          <h2 className="border-b border-(--color-secondary) pb-4 body-sm-medium">
            Action Needed
          </h2>
          {[
            {
              title: "Approve invoice item",
              sub: "John Smith - Designer · Due 18 Oct",
              contract: contracts[0],
            },
            {
              title: "Approve task submitted",
              sub: "Sarah Ione - Developer · Due 20 Oct",
              contract: contracts[1],
            },
          ].map((action) => (
            <div
              key={action.title}
              className="border-b border-(--color-secondary) py-4 last:border-b-0 last:pb-0"
            >
              <h3 className="body-xs-medium">{action.title}</h3>
              <p className="mt-2 body-xs text-(--color-text-caption)">
                {action.sub}
              </p>
              <Link
                to={billContractPath(action.contract.id)}
                state={{ showPendingItem: true }}
                className="mt-4 inline-block body-xs text-(--color-text-active)"
              >
                View details
              </Link>
            </div>
          ))}
        </BillPanel>
      </div>
    </div>
  );
}
