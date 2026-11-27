import { useState } from "react";
import Button from "@/components/shared/form/button";
import FormatCurrency from "@/components/shared/format-currency";
import {
  ChevronDownIcon,
  CloseIcon,
  PenIcon,
  PlusIcon,
  SkipIcon,
} from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import { usePayrollApi } from "../../../common/use-payroll-api";
import type { PayRunSchedule, PayRunStat } from "../data";
import { AddAdjustmentModal } from "../modals/add-adjustment-modal";
import { PayrunStatusModal } from "../modals/payrun-status-modal";
import { ConfirmActionModal } from "./confirm-action-modal";
import { ScheduleSummaryCard } from "./schedule-summary-card";

interface ActivePayRunCardProps {
  scheduleId: string;
  schedule: PayRunSchedule;
  /** The open run's totals; null while the schedule is incomplete (no run yet). */
  stats: PayRunStat[] | null;
  currency: string;
  /** The open run that Skip and Cancel end; null while the schedule is incomplete. */
  run: { runId: string; cutOffDate: string } | null;
  defaultOpen?: boolean;
  onProcess?: () => void;
  onEdit?: () => void;
  /** A skip or cancel opens the schedule's next period, and an adjustment reprices the run: re-read it. */
  onRunChanged?: () => void;
  onOpenCalendar?: () => void;
}

export const ActivePayRunCard = ({
  scheduleId,
  schedule,
  stats,
  currency,
  run,
  defaultOpen = false,
  onProcess,
  onEdit,
  onRunChanged,
  onOpenCalendar,
}: ActivePayRunCardProps) => {
  const { openModal } = useModal();
  const payroll = usePayrollApi();
  const [open, setOpen] = useState(defaultOpen);

  /** Skip and cancel both end the open run; only a cancelled one can be reopened. */
  const endRun = (action: "skip" | "cancel", runId: string, done: { title: string; message: string }) =>
    payroll.post(`runs/${encodeURIComponent(runId)}/${action}`, undefined).then(() => {
      onRunChanged?.();
      openModal(<PayrunStatusModal {...done} />);
    });

  const openAdjustmentFlow = () =>
    openModal(<AddAdjustmentModal scheduleId={scheduleId} onAdded={onRunChanged} />);

  const openSkipFlow = (runId: string) =>
    openModal(
      <ConfirmActionModal
        title="Skip Pay Run"
        message="Are you sure you want to skip this pay run schedule?"
        confirmLabel="Skip Schedule"
        onConfirm={() =>
          endRun("skip", runId, {
            title: "Pay Run Skipped",
            message: `You have successfully skipped this pay run schedule for ${schedule.paymentPeriod} pay cycle.`,
          })
        }
      />,
    );

  const openCancelFlow = ({ runId, cutOffDate }: { runId: string; cutOffDate: string }) =>
    openModal(
      <ConfirmActionModal
        title="Cancel Pay Run"
        message={`Are you sure you want to cancel this pay run? You can reopen it from Pay Run history until ${cutOffDate}.`}
        confirmLabel="Cancel Pay Run"
        cancelLabel="Don't Cancel"
        onConfirm={() =>
          endRun("cancel", runId, {
            title: "Pay Run Cancelled",
            message: `You have successfully cancelled the ${schedule.paymentPeriod} pay run. You can reopen it from Pay Run history until ${cutOffDate}.`,
          })
        }
      />,
    );

  const actionLinks = [
    { key: "edit", label: "Edit pay run", icon: <PenIcon />, onClick: onEdit },
    {
      key: "calendar",
      label: "Pay run calendar",
      icon: (
        <svg
          width="14"
          height="15"
          viewBox="0 0 14 15"
          fill="none"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12.6667 6.0013H0.666748M9.33341 0.667969V3.33464M4.00008 0.667969V3.33464M3.86675 14.0013H9.46675C10.5869 14.0013 11.1469 14.0013 11.5747 13.7833C11.9511 13.5916 12.257 13.2856 12.4488 12.9093C12.6667 12.4815 12.6667 11.9214 12.6667 10.8013V5.2013C12.6667 4.0812 12.6667 3.52114 12.4488 3.09332C12.257 2.717 11.9511 2.41104 11.5747 2.21929C11.1469 2.0013 10.5869 2.0013 9.46675 2.0013H3.86675C2.74664 2.0013 2.18659 2.0013 1.75877 2.21929C1.38244 2.41104 1.07648 2.717 0.884735 3.09332C0.666748 3.52114 0.666748 4.0812 0.666748 5.2013V10.8013C0.666748 11.9214 0.666748 12.4815 0.884735 12.9093C1.07648 13.2856 1.38244 13.5916 1.75877 13.7833C2.18659 14.0013 2.74664 14.0013 3.86675 14.0013Z"
            stroke="#3C329D"
            stroke-width="1.33333"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      ),
      onClick: onOpenCalendar,
    },
    {
      key: "adjust",
      label: "Add Adjustment",
      icon: <PlusIcon color="#3C329D" />,
      onClick: openAdjustmentFlow,
    },
    ...(run
      ? [
          {
            key: "skip",
            label: "Skip pay run",
            icon: <SkipIcon />,
            onClick: () => openSkipFlow(run.runId),
          },
          {
            key: "cancel",
            label: "Cancel pay run",
            icon: <CloseIcon />,
            onClick: () => openCancelFlow(run),
          },
        ]
      : []),
  ];

  return (
    <article className="border border-[#EEEEF4] bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <h2 className="body-sm-semibold text-[#1D1A27]">{schedule.name}</h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={open ? "Collapse schedule" : "Expand schedule"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid h-7 w-7 place-items-center rounded-full bg-[#3C329D]">
            <span
              className={`transition-transform [&_path]:stroke-white ${
                open ? "rotate-180" : ""
              }`}>
              <ChevronDownIcon />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-4 space-y-4">
          <p className="body-xs-semibold text-[#363146]">Next Pay run</p>
          <ScheduleSummaryCard schedule={schedule} />

          {stats ? (
            <div className="grid grid-cols-2 divide-x divide-y divide-[#EEEEF4] bg-[#F8FAFC] sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0 items-center text-center">
              {stats.map((stat) => (
                <div key={stat.label} className="px-4 py-3">
                  <p className="body-xs text-[#514A68]">{stat.label}</p>
                  <FormatCurrency
                    amount={Number(stat.amount)}
                    code={currency}
                    className="mt-1 block body-sm text-[#1D1A27]"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="bg-[#F8FAFC] px-4 py-3 body-xs text-[#514A68]">
              Add employees and a wallet in Edit pay run to start this schedule&rsquo;s pay runs.
            </p>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {actionLinks.map((link) => (
                <button
                  key={link.key}
                  type="button"
                  onClick={link.onClick}
                  className="flex items-center gap-1.5 body-xs-semibold text-[#3C329D]">
                  {link.icon}
                  {link.label}
                </button>
              ))}
            </div>
            {stats && (
              <Button className="normal-case" size="SMALL" onClick={onProcess}>
                Process Pay Run
              </Button>
            )}
          </div>
        </div>
      )}
    </article>
  );
};
