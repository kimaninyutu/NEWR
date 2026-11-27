import Button from "@/components/shared/form/button";
import { useModal } from "@/utils/hooks/useModal";
import { ModalShell } from "../../common/modal-shell";
import { paymentStatusColor, type PaymentRow } from "./data";

interface PaymentDetailModalProps {
  row: PaymentRow;
}

export const PaymentDetailModal = ({ row }: PaymentDetailModalProps) => {
  const { closeModal } = useModal();

  const fields: [string, string][] = [
    ["Employee", row.employee],
    ["Amount", `$${row.amount.toLocaleString()}`],
    ["Currency", row.currency],
    ["Method", row.method],
  ];

  return (
    <ModalShell title="Payment Details" className="max-w-[375px]">
      <div className="my-4 space-y-7">
        {fields.map(([label, value]) => (
          <div
            key={label}
            className="flex items-center justify-between body-sm">
            <span className="text-[#514A68]">{label}</span>
            <span className="text-[#1D1A27]">{value}</span>
          </div>
        ))}
        <div className="flex items-center justify-between body-sm">
          <span className="text-[#514A68]">Status</span>
          <span className={paymentStatusColor[row.status]}>{row.status}</span>
        </div>
      </div>
      <Button size="SMALL" className="w-full mt-8" onClick={closeModal}>
        Close
      </Button>
    </ModalShell>
  );
};
