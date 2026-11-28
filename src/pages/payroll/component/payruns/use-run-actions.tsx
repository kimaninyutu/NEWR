import { useModal } from "@/utils/hooks/useModal";
import { usePayrollApi } from "../../common/use-payroll-api";
import { ConfirmActionModal } from "./components/confirm-action-modal";
import { PayrunStatusModal } from "./modals/payrun-status-modal";

/** The run an action is for, with its dates as the dialogs show them. */
export interface RunRef {
  runId: string;
  /** "01/02/2027 - 28/02/2027". */
  period: string;
  cutOffDate: string;
}

type RunAction = "skip" | "cancel" | "reopen";

/**
 * Skip or cancel the upcoming run, or reopen a cancelled one before its
 * cut-off. Each asks first; a refusal stays in the dialog with the API's
 * reason. `onRunChanged` re-reads the schedules as soon as the action
 * settles, however the confirmation is then closed: a success moves the
 * schedule on, and a refusal means what was on screen was out of date.
 */
export function useRunActions(onRunChanged?: () => void) {
  const { openModal } = useModal();
  const payroll = usePayrollApi();

  const act = (action: RunAction, runId: string, done: { title: string; message: string }) =>
    payroll
      .post(`runs/${encodeURIComponent(runId)}/${action}`, undefined)
      .finally(() => onRunChanged?.())
      .then(() => openModal(<PayrunStatusModal {...done} />));

  return {
    skip: ({ runId, period }: RunRef) =>
      openModal(
        <ConfirmActionModal
          title="Skip Pay Run"
          message="Are you sure you want to skip this pay run schedule?"
          confirmLabel="Skip Schedule"
          onConfirm={() =>
            act("skip", runId, {
              title: "Pay Run Skipped",
              message: `You have successfully skipped this pay run schedule for ${period} pay cycle.`,
            })
          }
        />,
      ),

    cancel: ({ runId, period, cutOffDate }: RunRef) =>
      openModal(
        <ConfirmActionModal
          title="Cancel Pay Run"
          message={`Are you sure you want to cancel this pay run? You can reopen it from Pay Run history until ${cutOffDate}.`}
          confirmLabel="Cancel Pay Run"
          cancelLabel="Don't Cancel"
          onConfirm={() =>
            act("cancel", runId, {
              title: "Pay Run Cancelled",
              message: `You have successfully cancelled the ${period} pay run. You can reopen it from Pay Run history until ${cutOffDate}.`,
            })
          }
        />,
      ),

    reopen: ({ runId, period, cutOffDate }: RunRef) =>
      openModal(
        <ConfirmActionModal
          title="Reopen Pay Run"
          message={`Reopen the ${period} pay run? It takes the place of the next period's run.`}
          confirmLabel="Reopen Pay Run"
          onConfirm={() =>
            act("reopen", runId, {
              title: "Pay Run Reopened",
              message: `The ${period} pay run is open again. Process it before ${cutOffDate}.`,
            })
          }
        />,
      ),
  };
}
