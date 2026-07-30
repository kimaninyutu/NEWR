import { Table, type Column } from "@/components/shared/table";
import type { LeaveEntry, TeamMember } from "@/data/team-fake-data";

const StatIcon = () => (
  <svg width="16" height="16" viewBox="0 0 17 19" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M16 7.66667H1M11.8333 1V4.33333M5.16667 1V4.33333M5 17.6667H12C13.4001 17.6667 14.1002 17.6667 14.635 17.3942C15.1054 17.1545 15.4878 16.772 15.7275 16.3016C16 15.7669 16 15.0668 16 13.6667V6.66667C16 5.26654 16 4.56647 15.7275 4.03169C15.4878 3.56129 15.1054 3.17883 14.635 2.93915C14.1002 2.66667 13.4001 2.66667 12 2.66667H5C3.59987 2.66667 2.8998 2.66667 2.36502 2.93915C1.89462 3.17883 1.51217 3.56129 1.27248 4.03169C1 4.56647 1 5.26654 1 6.66667V13.6667C1 15.0668 1 15.7669 1.27248 16.3016C1.51217 16.772 1.89462 17.1545 2.36502 17.3942C2.8998 17.6667 3.59987 17.6667 5 17.6667Z"
      stroke="#3C329D"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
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
    { title: "Days per year", value: timeOff.daysPerYear, subtitle: "In the contract" },
    { title: "Pending Requests", value: timeOff.pendingRequests, subtitle: "Awaiting Approval" },
    { title: "Holidays", value: timeOff.holidays, subtitle: timeOff.holidaysNote },
    { title: "Days Upcoming", value: timeOff.daysUpcoming, subtitle: timeOff.daysUpcomingNote },
    { title: "Days Available", value: timeOff.daysAvailable, subtitle: "To book time off" },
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
        <span className={`font-medium ${STATUS_COLOR[l.status] ?? "text-[#363146]"}`}>
          {l.status}
        </span>
      ),
    },
    {
      header: "",
      render: () => (
        <button
          onClick={() => console.log("View leave request")}
          className="text-gray-600 hover:text-[#3C329D] font-medium transition-colors"
        >
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {cards.map((card) => (
          <div
            key={card.title}
            className="bg-white border border-[#EEEEF4] rounded p-4 flex flex-col gap-2 min-w-0"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <StatIcon />
              <h3 className="text-[#363146] font-medium text-xs truncate">
                {card.title}
              </h3>
            </div>
            <div>
              <p className="text-lg font-semibold text-[#1D1A27]">{card.value}</p>
              <p className="text-xs text-[#8B83A4] mt-0.5 truncate">
                {card.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="">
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
