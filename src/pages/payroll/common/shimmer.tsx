import { cn } from "@/utils/utils";

/** A grey pulsing shape standing in for text, a figure or an icon while it loads. */
export const ShimmerBar = ({ className }: { className?: string }) => (
  <span aria-hidden="true" className={cn("block animate-pulse rounded bg-[#EEEEF4]", className)} />
);

/** Tells screen readers a section is loading; the shimmer itself is hidden from them. */
export const LoadingStatus = ({ label }: { label: string }) => (
  <span role="status" aria-label={label} className="sr-only" />
);

/** A summary card (icon and label, figure, caption) drawn entirely in shimmer. */
export const StatCardShimmer = () => (
  <article
    aria-hidden="true"
    className="min-h-[120px] space-y-3 border border-[#EEEEF4] bg-white px-4 py-3">
    <div className="flex items-center gap-1.5">
      <ShimmerBar className="h-5 w-5 rounded-full" />
      <ShimmerBar className="h-4 w-28" />
    </div>
    <ShimmerBar className="mt-2 h-7 w-32" />
    <ShimmerBar className="h-4 w-36" />
  </article>
);
