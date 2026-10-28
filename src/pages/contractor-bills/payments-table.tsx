import { useNavigate } from "react-router";
import { Table, type Column } from "@/components/shared/table";
import { EyeIcon } from "@/components/shared/icons";
import type { BillPayment } from "./types";
import { Status, RowMenu } from "./components";
import { dollars } from "./formatters";
import { billPaymentPath } from "./routes";

export default function PaymentsTable({
  payments,
  compact = false,
}: {
  payments: BillPayment[];
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const columns: Column<BillPayment>[] = [
    { header: "Contractor", accessor: "contractor" },
    { header: "Amount", render: (payment) => dollars(payment.amount, 0) },
    { header: "Currency", accessor: "currency" },
    ...(!compact ? [{ header: "Method", accessor: "method" as const }] : []),
    {
      header: "Status",
      render: (payment) => <Status value={payment.status} />,
    },
    {
      header: "",
      render: (payment) =>
        compact ? (
          <button
            type="button"
            onClick={() => navigate(billPaymentPath(payment.id))}
            className="body-xs"
          >
            View
          </button>
        ) : (
          <RowMenu
            label={`Actions for ${payment.contractor}`}
            actions={[
              {
                label: "View details",
                icon: <EyeIcon />,
                onClick: () => navigate(billPaymentPath(payment.id)),
              },
            ]}
          />
        ),
    },
  ];
  return (
    <Table
      data={payments}
      columns={columns}
      keyExtractor={(payment) => payment.id}
      className="[&_table]:border-spacing-y-0 [&_td]:px-4 [&_td]:py-4 [&_th]:px-4 [&_th]:py-3"
    />
  );
}
