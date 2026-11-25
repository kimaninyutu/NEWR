import FormatCurrency from "../shared/format-currency";

export const LimitRow = ({
  label,
  total,
  used,
  remaining,
  currency,
}: {
  label: string;
  total: number | string;
  used: number | string;
  remaining: number | string;
  currency: string;
}) => {
  const pct =
    Number(total) > 0 ? Math.min((Number(used) / Number(total)) * 100, 100) : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="body-sm-medium text-[#363146]">{label}</p>
        <p className="body-sm-medium text-[#363146]">
          <FormatCurrency amount={Number(total)} code={currency} />
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <div className="w-full h-3 bg-[#DFDFEA] rounded-full overflow-hidden">
          <div
            className="h-3 bg-[#3C329D] rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-sm text-[#363146] opacity-60">
          Available{" "}
          <FormatCurrency amount={Number(remaining)} code={currency} />
        </span>
      </div>
    </div>
  );
};
