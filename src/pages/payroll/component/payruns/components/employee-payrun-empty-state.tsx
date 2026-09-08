interface EmployeePayrunEmptyStateProps {
  onAddEmployee: () => void;
}

/** Shown in the Earnings step when no employees have been added to the pay run yet. */
export const EmployeePayrunEmptyState = ({
  onAddEmployee,
}: EmployeePayrunEmptyStateProps) => (
  <button
    type="button"
    onClick={onAddEmployee}
    className="flex w-full flex-col items-center justify-center gap-4 rounded border border-[#EEEEF4] py-16 text-center">
    <img src="/assets/noBeneficiary.svg" alt="" className="h-28 w-28" />
    <span className="body-sm-semibold text-[#363146]">
      Add Employee to Payrun
    </span>
  </button>
);
