import { CutOffPeriod } from "./cut-off-period";

export const UpcomingPayRun = () => (
  <section className="border border-[#EEEEF4] bg-white px-4 py-4">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-2">
        <p className="body-md-semibold text-[#1D1A27]">Upcoming Pay Run</p>
        <h2 className="mt-1 h5 text-[#1D1A27]">
          March 2026 - Bi Weekly Schedule
        </h2>
        <p className="mt-1 body-sm font-normal text-[#363146]">
          Please make all necessary changes before April 20th (Cut off period)
        </p>
      </div>
      <CutOffPeriod days={2} hours={23} minutes={1} />
    </div>
  </section>
);
