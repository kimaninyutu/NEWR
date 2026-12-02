import Button from "@/components/shared/form/button";
import { AlertIcon, BackArrowIcon } from "@/components/shared/icons";

interface RunBlockedCardProps {
  /** The API's reason, shown as it says it. */
  reason: string;
  onBack: () => void;
  /** Offered when retrying could help (no answer, or a server error). */
  onRetry?: () => void;
  /** Offered when the run itself needs changing (a refused quote). */
  onEditPayRun?: () => void;
}

/**
 * Why the run cannot go on, and the way forward. A run that needs changing
 * (e.g. an employee with no net pay) is fixed in Edit Pay Run, so it offers
 * that; a failure to answer offers to try again; anything else offers only
 * the way back.
 */
export const RunBlockedNotice = ({ reason, onBack, onRetry, onEditPayRun }: RunBlockedCardProps) => (
  <article className="mx-auto max-w-[560px] border border-[#EEEEF4] bg-white px-6 py-10 text-center">
    <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#FDECEC]">
      <AlertIcon />
    </span>
    <h2 className="mt-4 h6 text-[#1D1A27]">
      {onEditPayRun ? "This pay run can't be processed yet" : "We couldn't load this pay run"}
    </h2>
    <p role="alert" className="mt-3 whitespace-pre-line body-sm text-[#363146]">
      {reason}
    </p>
    {onEditPayRun && (
      <p className="mt-2 body-xs text-[#514A68]">Fix it in Edit Pay Run, then come back.</p>
    )}
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      {onRetry && (
        <Button size="SMALL" className="normal-case" onClick={onRetry}>
          Try again
        </Button>
      )}
      {onEditPayRun && (
        <Button size="SMALL" className="normal-case" onClick={onEditPayRun}>
          Edit Pay Run
        </Button>
      )}
      <Button size="SMALL" color="WHITE" className="normal-case" onClick={onBack}>
        Back to Pay Runs
      </Button>
    </div>
  </article>
);

/** Process Pay Run when there is no run to show: the notice under the page's header. */
export const RunBlockedCard = (props: RunBlockedCardProps) => (
  <section className="space-y-5 py-6">
    <div className="flex items-center gap-3">
      <button type="button" aria-label="Go back" onClick={props.onBack}>
        <BackArrowIcon />
      </button>
      <h1 className="body-md-semibold text-[#1D1A27]">Process Pay Run</h1>
    </div>
    <RunBlockedNotice {...props} />
  </section>
);
