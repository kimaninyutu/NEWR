import type { Hire } from "@/utils/lib/types/hiring.types";
import { humanizeKey } from "@/utils/utils";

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

export const TimeOffTab = ({ hire }: { hire: Hire }) => {
  const timeOff = hire.compensation?.time_off;

  const cards = [
    {
      title: "Annual Leave",
      value:
        timeOff?.annual_leave_days !== undefined &&
        timeOff.annual_leave_days !== null
          ? `${timeOff.annual_leave_days} Days`
          : "Nil",
      subtitle: "In the contract",
      color: "#363146",
    },
    {
      title: "Sick Leave",
      value:
        timeOff?.sick_leave_days !== undefined &&
        timeOff.sick_leave_days !== null
          ? `${timeOff.sick_leave_days} Days`
          : "Nil",
      subtitle: "In the contract",
      color: "#3C329D",
    },
    {
      title: "Policy Type",
      value: timeOff?.policy_type ? humanizeKey(timeOff.policy_type) : "Nil",
      subtitle: "Leave policy",
      color: "#0DB200",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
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
        <p className="text-sm text-[#8B83A4] text-center py-10">
          No leave requests available yet.
        </p>
      </div>
    </div>
  );
};
