import { PlusIcon } from "@/components/shared/icons";
import type { PayLineItem } from "../data";
import FormatCurrency from "@/components/shared/format-currency";

interface PayDetailSectionProps {
  title: string;
  items: PayLineItem[];
  addLabel?: string;
  onAdd?: () => void;
}

export const PayDetailSection = ({
  title,
  items,
  addLabel,
  onAdd,
}: PayDetailSectionProps) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between rounded-tr-xl rounded-tl-xl  bg-[#F8FAFC] px-4 py-2.5">
      <p className="body-sm-semibold text-[#1D1A27]">{title}</p>
      {addLabel && (
        <button
          type="button"
          onClick={onAdd}
          className="flex items-center gap-1 body-xs-semibold text-[#3C329D]">
          <PlusIcon color="#3C329D" />
          {addLabel}
        </button>
      )}
    </div>
    {items.map((item, index) => (
      <div
        key={item.id}
        className={`flex items-center justify-between gap-2 text-sm capitalize  bg-[#F8FAFC] px-4 py-2.5 ${
          index === items.length - 1
            ? "rounded-br-xl rounded-bl-xl"
            : "bg-white"
        }`}>
        <span>{item.label}</span>
        <span>
          <FormatCurrency amount={Number(item.amount)} code={item.currency} />
        </span>
      </div>
    ))}
  </div>
);
