import { useNavigate } from "react-router";
import type { Column } from "@/components/shared/table";
import { EyeIcon } from "@/components/shared/icons";
import type { ContractorPayment } from "@/utils/lib/types/contractor-bills.types";
import { Status, RowMenu } from "../shared/components";
import { billMoney, billLabel, contractorName } from "../shared/read-formatters";
import { BillReadTable } from "../shared/read-components";
import { billPaymentPath } from "../routes";
export default function PaymentsTable({
  payments,
  loading = false,
  error,
  onRetry,
}: {
  payments: ContractorPayment[];
  loading?: boolean;
  error?: string;
  onRetry: () => void;
}) {
  const navigate = useNavigate();
  const columns: Column<ContractorPayment>[] = [
    {
      header: "Contractor",
      render: (payment) => contractorName(payment.contractor),
    },
    {
      header: "Amount",
      render: (payment) => billMoney(payment.amount, payment.currency),
    },
    { header: "Currency", accessor: "currency" },
    { header: "Method", render: (payment) => payment.method_label || "-" },
    {
      header: "Status",
      render: (payment) => <Status value={billLabel(payment.status)} />,
    },
    {
      header: "",
      render: (payment) => (
        <RowMenu
          label={`Actions for ${contractorName(payment.contractor)}`}
          actions={[
            {
              label: "View details",
              icon: <EyeIcon />,
              onClick: () => navigate(billPaymentPath(payment.invoice_id)),
            },
          ]}
        />
      ),
    },
  ];
  return (
    <BillReadTable
      rows={payments}
      columns={columns}
      loading={loading}
      error={error}
      onRetry={onRetry}
      keyExtractor={(payment) => payment.invoice_id}
      emptyTitle="No payments found"
      emptyDescription="Your contractor payments will appear here."
    />
  );
}
