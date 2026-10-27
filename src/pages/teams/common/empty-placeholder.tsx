const InfoIcon = () => (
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
      stroke-width="1.66667"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

export const EmptyPlaceholder = ({ message }: { message: string }) => (
  <div className="flex items-center gap-2.5 py-3 px-4 rounded border border-[#EBEBEF] text-[#514A68] text-xs font-medium bg-white">
    <InfoIcon />
    <span>{message}</span>
  </div>
);
