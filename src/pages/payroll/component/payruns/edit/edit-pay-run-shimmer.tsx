import { BackArrowIcon } from "@/components/shared/icons";
import { LoadingStatus, ShimmerBar } from "../../../common/shimmer";
import { EmployeeTable } from "../components/employee-table";

const SUMMARY_ITEMS = 4;

/**
 * Edit Pay Run while its schedule loads: the page title and back button are
 * real, the schedule, wallet and toolbar are shimmer, and the employee table
 * keeps its headers over shimmer rows.
 */
export const EditPayRunShimmer = ({ onBack }: { onBack: () => void }) => (
  <section className="space-y-5 py-6">
    <LoadingStatus label="Loading pay run" />
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Go back" onClick={onBack}>
          <BackArrowIcon />
        </button>
        <h1 className="body-md-semibold text-[#1D1A27]">Edit Pay Run</h1>
      </div>
      <ShimmerBar className="h-8 w-32" />
    </div>

    <article className="space-y-6 border border-[#EEEEF4] bg-white p-3 sm:p-6">
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-4 rounded border border-[#EEEEF4] px-3 py-3">
        {Array.from({ length: SUMMARY_ITEMS }, (_, item) => (
          <div key={item} className="flex flex-col gap-3">
            <ShimmerBar className="h-4 w-24" />
            <ShimmerBar className="h-3 w-16" />
          </div>
        ))}
        <ShimmerBar className="h-7 w-28" />
      </div>

      <div
        aria-hidden="true"
        className="flex items-start justify-between gap-4 border border-[#EEEEF4] p-6">
        <div className="space-y-4">
          <ShimmerBar className="h-5 w-40" />
          <ShimmerBar className="h-4 w-28" />
          <ShimmerBar className="h-7 w-36" />
        </div>
        <ShimmerBar className="h-7 w-28" />
      </div>

      <div aria-hidden="true" className="my-5 flex justify-between gap-3">
        <div className="flex gap-3">
          <ShimmerBar className="h-9 w-[363px] max-w-full" />
          <ShimmerBar className="h-9 w-20" />
        </div>
        <ShimmerBar className="h-9 w-32" />
      </div>
      <div className="mt-3">
        <EmployeeTable employees={[]} loading />
      </div>
    </article>
  </section>
);
