import { Table, type Column } from "@/components/shared/table";
import type { LeaveEntry, TeamMember } from "@/data/team-fake-data";

const StatIcon = ({ color }: { color: string }) => (
  <svg
    width="19"
    height="19"
    viewBox="0 0 19 19"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <path
      d="M4.37467 17.4681L9.16634 9.16871M13.333 1.95183C9.73869 -0.123349 5.24104 0.783395 2.70467 3.90449C2.45711 4.20912 2.33333 4.36144 2.29733 4.57967C2.26868 4.75331 2.31112 4.98341 2.39983 5.1354C2.51132 5.32643 2.70894 5.44052 3.10416 5.66871L15.2285 12.6687C15.6237 12.8969 15.8214 13.011 16.0425 13.012C16.2185 13.0129 16.439 12.9346 16.5751 12.8229C16.7461 12.6826 16.8161 12.4993 16.9561 12.1326C18.3909 8.37547 16.9273 4.02701 13.333 1.95183ZM13.333 1.95183C11.7387 1.03136 8.58078 3.51627 6.27959 7.50204M13.333 1.95183C14.9273 2.87231 14.3543 6.8496 12.0531 10.8354M17.4997 17.502H0.833008"
      stroke={color}
      stroke-width="1.66667"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const STATUS_COLOR: Record<string, string> = {
  Approved: "text-[#078900]",
  Pending: "text-[#DA6D1F]",
};

export const TimeOffTab = ({ member }: { member: TeamMember }) => {
  const { timeOff } = member;

  const cards = [
    {
      title: "Days per year",
      value: timeOff.daysPerYear,
      subtitle: "In the contract",
      color: "#363146",
    },
    {
      title: "Pending Requests",
      value: timeOff.pendingRequests,
      subtitle: "Awaiting Approval",
      color: "#DA6D1F",
    },
    {
      title: "Holidays",
      value: timeOff.holidays,
      subtitle: timeOff.holidaysNote,
      color: "#3C329D",
    },
    {
      title: "Days Upcoming",
      value: timeOff.daysUpcoming,
      subtitle: timeOff.daysUpcomingNote,
      color: "#3C329D",
    },
    {
      title: "Days Available",
      value: timeOff.daysAvailable,
      subtitle: "To book time off",
      color: "#0DB200",
    },
  ];

  const columns: Column<LeaveEntry>[] = [
    { header: "Leave Type", accessor: "type" },
    { header: "Duration", accessor: "duration" },
    { header: "Start Date", accessor: "startDate" },
    { header: "End Date", accessor: "endDate" },
    { header: "Notes", accessor: "notes" },
    {
      header: "Status",
      render: (l) => (
        <span
          className={`font-medium ${STATUS_COLOR[l.status] ?? "text-[#363146]"}`}>
          {l.status}
        </span>
      ),
    },
    {
      header: "",
      render: () => (
        <button
          onClick={() => console.log("View leave request")}
          className="text-gray-600 hover:text-[#3C329D] font-medium transition-colors">
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6 ">
      <div className="h-[128px] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 ">
        {cards.map((card) => (
          <div
            key={card.title}
            className="flex flex-col justify-center gap-3 p-4 min-w-0 bg-white rounded">
            <div className="flex items-center gap-1.5 min-w-0">
              <StatIcon color={card.color} />
              <h3 className="text-[#363146] font-medium text-xs truncate">
                {card.title}
              </h3>
            </div>
            <div>
              <p className="text-lg font-semibold text-[#3C329D]">
                {card.value}
              </p>
              <p className="text-xs text-[#514A68] mt-0.5 truncate">
                {card.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-[#EBEBEF] rounded p-6">
        <h3 className="text-sm font-semibold text-[#1D1A27] mb-4">
          Leave Summary
        </h3>
        <Table
          data={timeOff.leaveSummary}
          columns={columns}
          keyExtractor={(l) => `${l.type}-${l.startDate}`}
        />
      </div>
    </div>
  );
};
