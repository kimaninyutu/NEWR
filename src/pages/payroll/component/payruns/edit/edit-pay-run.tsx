import { useState } from "react";
import { useNavigate } from "react-router";
import Button from "@/components/shared/form/button";
import FormatCurrency from "@/components/shared/format-currency";
import { BackArrowIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import {
  availableEmployees,
  employeeFromAvailable,
  payRunEmployees,
  payRunSchedule,
  payrunWallets,
  type Employee,
} from "../data";
import { usePayrun } from "../context/use-payrun";
import { ConfirmActionModal } from "../components/confirm-action-modal";
import { EmployeeTable } from "../components/employee-table";
import { ScheduleSummaryCard } from "../components/schedule-summary-card";
import { WalletCurrencyIcon } from "../components/wallet-currency-icon";
import { AddEmployeeModal } from "../modals/add-employee-modal";
import { ChangeWalletModal } from "../modals/change-wallet-modal";
import { EmployeePayDetailModal } from "../modals/employee-pay-detail-modal";
import { PayrunStatusModal } from "../modals/payrun-status-modal";
import { ScheduleFormModal } from "../modals/schedule-form-modal";
import { EmployeeToolbar } from "../components/employee-toolbar";
import { EmployeeRowMenu } from "./employee-row-menu";

const SecondaryAction = ({ onClick, children }: { onClick: () => void; children: string }) => (
  <button
    type="button"
    onClick={onClick}
    className="h-fit rounded bg-[#EEEEF4] px-2.5 py-1.5 text-[11px] text-[#1D1A27]">
    {children}
  </button>
);

/** Standalone screen at `/payroll/pay-runs/edit`. */
export const EditPayRun = () => {
  const navigate = useNavigate();
  const { openModal } = useModal();
  const { setScheduleStatus, selectedWalletId, setSelectedWalletId } =
    usePayrun();
  const [search, setSearch] = useState("");
  const [employees, setEmployees] = useState(payRunEmployees);
  const [rowMenu, setRowMenu] = useState<{
    employee: Employee;
    rect: DOMRect;
  } | null>(null);

  const wallet =
    payrunWallets.find((option) => option.id === selectedWalletId) ??
    payrunWallets[0];

  const shownEmployees = employees.filter((employee) =>
    employee.name.toLowerCase().includes(search.toLowerCase()),
  );

  const backToPayRuns = () =>
    navigate("/payroll", { state: { tab: "payrun" } });

  const openEditSchedule = () =>
    openModal(<ScheduleFormModal />);

  const openAddEmployee = () =>
    openModal(
      <AddEmployeeModal
        employees={availableEmployees}
        existingIds={employees.map((employee) => employee.id)}
        onAdd={(added) =>
          setEmployees((current) => [
            ...current,
            ...added.map(employeeFromAvailable),
          ])
        }
      />,
    );

  const openChangeWallet = () =>
    openModal(
      <ChangeWalletModal
        selectedWalletId={selectedWalletId}
        onConfirm={setSelectedWalletId}
      />,
    );

  const openDeleteFlow = () =>
    openModal(
      <ConfirmActionModal
        title="Delete Pay Run Schedule"
        message="Are you sure you want to delete this pay run schedule?"
        confirmLabel="Delete Schedule"
        onConfirm={() =>
          openModal(
            <PayrunStatusModal
              title="Schedule Deleted"
              message="You have successfully deleted the bi-weekly pay run schedule."
              onDone={() => {
                setScheduleStatus("none");
                backToPayRuns();
              }}
            />,
          )
        }
      />,
    );

  const skipEmployee = (employee: Employee) =>
    openModal(
      <ConfirmActionModal
        title="Skip Employee"
        message={`Are you sure you want to skip ${employee.name} in this pay run?`}
        confirmLabel="Skip Employee"
        onConfirm={() =>
          openModal(
            <PayrunStatusModal
              title="Employee Skipped"
              message={`${employee.name} has been skipped for this pay run.`}
            />,
          )
        }
      />,
    );

  const removeEmployee = (employee: Employee) =>
    openModal(
      <ConfirmActionModal
        title="Remove Employee"
        message={`Are you sure you want to remove ${employee.name} from this pay run?`}
        confirmLabel="Remove Employee"
        onConfirm={() =>
          openModal(
            <PayrunStatusModal
              title="Employee Removed"
              message={`${employee.name} has been removed from this pay run.`}
              onDone={() =>
                setEmployees((current) =>
                  current.filter((item) => item.id !== employee.id),
                )
              }
            />,
          )
        }
      />,
    );

  return (
    <section className="space-y-5 py-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Go back" onClick={backToPayRuns}>
            <BackArrowIcon />
          </button>
          <h1 className="body-md-semibold text-[#1D1A27]">Edit Pay Run</h1>
        </div>
        <Button
          className="normal-case !bg-[#F04C4C] !text-white"
          size="SMALL"
          onClick={openDeleteFlow}>
          Delete Schedule
        </Button>
      </div>

      <article className="space-y-6 border border-[#EEEEF4] bg-white p-3 sm:p-6">
        <ScheduleSummaryCard
          schedule={payRunSchedule}
          action={<SecondaryAction onClick={openEditSchedule}>Edit Schedule</SecondaryAction>}
        />

        <div className="flex items-start justify-between gap-4 border border-[#EEEEF4] p-6">
          <div className="space-y-4">
            <p className="flex items-center gap-2 body-md text-[#1D1A27]">
              <WalletCurrencyIcon currency={wallet.currency} />
              {wallet.name}
            </p>
            <div>
              <p className="body-sm text-[#514A68]">Available Balance</p>
              <FormatCurrency
                amount={Number(wallet.balance)}
                code={wallet.currency}
                className="mt-1 block h5 text-[#3C329D]"
              />
            </div>
          </div>
          <div className="flex flex-col items-end gap-12">
            <span className="rounded bg-[#D6F5D3] px-1 py-0.5 text-[10px] text-[#078900]">
              {wallet.status}
            </span>
            <SecondaryAction onClick={openChangeWallet}>Change Wallet</SecondaryAction>
          </div>
        </div>

        <EmployeeToolbar
          search={search}
          onSearchChange={setSearch}
          onAddEmployee={openAddEmployee}
        />
        <div className="mt-3">
          <EmployeeTable
            employees={shownEmployees}
            onRowAction={(employee, rect) =>
              setRowMenu((current) =>
                current?.employee.id === employee.id
                  ? null
                  : { employee, rect },
              )
            }
          />
        </div>
      </article>

      {rowMenu && (
        <EmployeeRowMenu
          employee={rowMenu.employee}
          anchorRect={rowMenu.rect}
          onClose={() => setRowMenu(null)}
          onAddAdjustment={() =>
            openModal(<EmployeePayDetailModal employee={rowMenu.employee} />)
          }
          onSkipEmployee={() => skipEmployee(rowMenu.employee)}
          onRemoveEmployee={() => removeEmployee(rowMenu.employee)}
        />
      )}
    </section>
  );
};
