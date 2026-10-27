const RowInfoIcon = () => (
  <svg
    width="19"
    height="19"
    viewBox="0 0 19 19"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M9.16732 12.4997V9.16634M9.16732 5.83301H9.17565M17.5007 9.16634C17.5007 13.7687 13.7697 17.4997 9.16732 17.4997C4.56494 17.4997 0.833984 13.7687 0.833984 9.16634C0.833984 4.56397 4.56494 0.833008 9.16732 0.833008C13.7697 0.833008 17.5007 4.56397 17.5007 9.16634Z"
      stroke="#514A68"
      strokeWidth="1.66667"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-2.5 py-3 px-4 rounded border border-[#EBEBEF] text-xs font-medium bg-white">
    <span className="flex items-center gap-2.5 text-[#514A68]">
      <RowInfoIcon />
      {label}
    </span>
    <span className="text-[#1D1A27] text-sm">{value}</span>
  </div>
);

export const AmountCard = ({
  label,
  amount,
  dateRange,
}: {
  label: string;
  amount: string;
  dateRange: string;
}) => (
  <div className="flex items-center justify-between gap-2.5 py-3 px-4 rounded border border-[#EBEBEF] bg-white">
    <span className="flex items-center gap-2.5 text-xs font-medium text-[#514A68]">
      <RowInfoIcon />
      {label}
    </span>
    <span className="text-right">
      <p className="text-sm font-semibold text-[#1D1A27]">{amount}</p>
      <p className="text-xs text-[#8B83A4] mt-0.5">{dateRange}</p>
    </span>
  </div>
);
