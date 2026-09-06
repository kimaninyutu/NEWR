interface UpcomingPayDaysProps {
  onOpenPayRuns: () => void;
}

const scheduledPayDays = [
  ["Bi-weekly Schedule", "5 Employees", "March 15th"],
  ["Monthly Schedule", "49 Employees", "March 30th"],
] as const;

export const UpcomingPayDays = ({ onOpenPayRuns }: UpcomingPayDaysProps) => (
  <aside className="border border-[#EEEEF4] bg-white p-4 h-fit">
    <h2 className="body-sm-semibold text-[#1D1A27]">Upcoming Pay Days</h2>
    <div className="mt-4 space-y-3">
      {scheduledPayDays.map(([name, team, date]) => (
        <button
          onClick={onOpenPayRuns}
          key={name}
          className="block w-full border border-[#EEEEF4] p-3 text-left hover:border-[#3C329D]">
          <p className="body-xs-semibold text-[#363146]">{name}</p>
          <p className="mt-1 body-xs text-[#514A68]">{team}</p>
          <p className="mt-3 body-xs-semibold text-[#3C329D]">{date}</p>
        </button>
      ))}
    </div>
  </aside>
);
