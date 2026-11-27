import { LoadingStatus, ShimmerBar } from "../../../common/shimmer";

const SUMMARY_ITEMS = 4;
const STATS = 6;
const LINKS = 4;

/** The first pay run card, open, drawn entirely in shimmer while the schedules load. */
export const ActivePayRunCardShimmer = () => (
  <article className="border border-[#EEEEF4] bg-white p-4 sm:p-5">
    <LoadingStatus label="Loading pay run schedules" />
    <div aria-hidden="true">
      <div className="flex items-center justify-between">
        <ShimmerBar className="h-5 w-40" />
        <ShimmerBar className="h-7 w-7 rounded-full" />
      </div>
      <div className="mt-4 space-y-4">
        <ShimmerBar className="h-3 w-24" />
        <div className="flex items-center justify-between gap-4 rounded border border-[#EEEEF4] px-3 py-3">
          {Array.from({ length: SUMMARY_ITEMS }, (_, item) => (
            <div key={item} className="flex flex-col gap-3">
              <ShimmerBar className="h-4 w-24" />
              <ShimmerBar className="h-3 w-16" />
            </div>
          ))}
          <ShimmerBar className="h-4 w-12" />
        </div>
        <div className="grid grid-cols-2 divide-x divide-y divide-[#EEEEF4] bg-[#F8FAFC] sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
          {Array.from({ length: STATS }, (_, stat) => (
            <div key={stat} className="flex flex-col items-center gap-2 px-4 py-3">
              <ShimmerBar className="h-3 w-20" />
              <ShimmerBar className="h-4 w-24" />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex gap-6">
            {Array.from({ length: LINKS }, (_, link) => (
              <ShimmerBar key={link} className="h-4 w-24" />
            ))}
          </div>
          <ShimmerBar className="h-8 w-36" />
        </div>
      </div>
    </div>
  </article>
);
