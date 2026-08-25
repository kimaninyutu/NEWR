import { Link } from "react-router";

type QuickActionIcon = "staff" | "invoice" | "swap" | "transfer";

interface QuickAction {
  label: string;
  icon: QuickActionIcon;
  to?: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { label: "Add Staff", icon: "staff" },
  { label: "Create Invoice", icon: "invoice", to: "/invoices" },
  { label: "Swap", icon: "swap", to: "/swap" },
  { label: "Transfer Funds", icon: "transfer" },
];

const ActionIcon = ({ icon }: { icon: QuickActionIcon }) => {
  if (icon === "staff") {
    return (
      <svg width="29" height="25" viewBox="0 0 29 25" fill="none">
        <path
          d="M19.6667 1.62368C21.6423 2.60548 23 4.64419 23 7C23 9.35581 21.6423 11.3945 19.6667 12.3763M22.3333 19.3552C24.3486 20.2671 26.1634 21.7533 27.6667 23.6667M1 23.6667C3.59532 20.3634 7.11891 18.3333 11 18.3333C14.8811 18.3333 18.4047 20.3634 21 23.6667M17 7C17 10.3137 14.3137 13 11 13C7.68629 13 5 10.3137 5 7C5 3.68629 7.68629 1 11 1C14.3137 1 17 3.68629 17 7Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (icon === "invoice") {
    return (
      <svg width="24" height="29" viewBox="0 0 24 29" fill="none">
        <path
          d="M14.3333 1.35937V6.86676C14.3333 7.6135 14.3333 7.98687 14.4787 8.27208C14.6065 8.52296 14.8105 8.72694 15.0613 8.85477C15.3466 9.00009 15.7199 9.00009 16.4667 9.00009H21.9741M17 15.6667H6.33333M17 21H6.33333M9 10.3333H6.33333M14.3333 1H7.4C5.15979 1 4.03969 1 3.18404 1.43597C2.43139 1.81947 1.81947 2.43139 1.43597 3.18404C1 4.03968 1 5.15979 1 7.4V21.2667C1 23.5069 1 24.627 1.43597 25.4826C1.81947 26.2353 2.43139 26.8472 3.18404 27.2307C4.03969 27.6667 5.15979 27.6667 7.4 27.6667H15.9333C18.1735 27.6667 19.2936 27.6667 20.1493 27.2307C20.9019 26.8472 21.5139 26.2353 21.8974 25.4826C22.3333 24.627 22.3333 23.5069 22.3333 21.2667V9L14.3333 1Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (icon === "swap") {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <path
          d="M8.00008 2.66406L10.6667 5.33073L8.00008 7.9974M10.6667 5.33073H8.00008C5.05456 5.33073 2.66675 7.71854 2.66675 10.6641M24.0001 29.3307L21.3334 26.6641L24.0001 23.9974M21.3334 26.6641H24.0001C26.9456 26.6641 29.3334 24.2762 29.3334 21.3307M17.8896 17.887C18.9326 18.3851 20.1005 18.6641 21.3334 18.6641C25.7517 18.6641 29.3334 15.0823 29.3334 10.6641C29.3334 6.24578 25.7517 2.66406 21.3334 2.66406C16.9151 2.66406 13.3334 6.24578 13.3334 10.6641C13.3334 11.897 13.6123 13.0648 14.1105 14.1078M18.6667 21.3307C18.6667 25.749 15.085 29.3307 10.6667 29.3307C6.24847 29.3307 2.66675 25.749 2.66675 21.3307C2.66675 16.9125 6.24847 13.3307 10.6667 13.3307C15.085 13.3307 18.6667 16.9125 18.6667 21.3307Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <path
        d="M13.9993 18.0002L27.9993 4.00023M14.1694 18.4377L17.6735 27.4483C17.9822 28.2421 18.1366 28.639 18.359 28.7549C18.5518 28.8553 18.7815 28.8555 18.9744 28.7552C19.1969 28.6396 19.3517 28.2429 19.6614 27.4495L28.4485 4.93249C28.728 4.21625 28.8677 3.85813 28.7913 3.6293C28.7249 3.43056 28.5689 3.27461 28.3702 3.20822C28.1414 3.13177 27.7833 3.27152 27.067 3.55103L4.55002 12.3382C3.75659 12.6478 3.35987 12.8026 3.24426 13.0251C3.14404 13.2181 3.14417 13.4477 3.24462 13.6405C3.3605 13.8629 3.75739 14.0173 4.55119 14.326L13.5619 17.8301C13.723 17.8928 13.8036 17.9241 13.8714 17.9725C13.9315 18.0154 13.9841 18.068 14.027 18.1281C14.0754 18.196 14.1067 18.2765 14.1694 18.4377Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const actionClassName =
  "flex flex-col items-center justify-center gap-2 rounded p-4";

const DashboardQuickAction = () => {
  return (
    <div className="flex flex-col gap-4 w-full md:w-[393px] h-[272px] rounded bg-white p-6">
      <p className="text-(--color-text-body) body-md font-semibold mb-3">
        Quick Actions
      </p>

      <div className="grid grid-cols-2 gap-4">
        {QUICK_ACTIONS.map((action) => {
          const content = (
            <>
              <span className={action.to ? "text-[#3C329D]" : "text-[#A8A3BC]"}>
                <ActionIcon icon={action.icon} />
              </span>
              <span
                className={`body-sm font-medium ${
                  action.to
                    ? "text-(--color-text-body)"
                    : "text-(--color-text-disabled)"
                }`}>
                {action.label}
              </span>
            </>
          );

          if (action.to) {
            return (
              <Link
                key={action.label}
                to={action.to}
                className={`${actionClassName} bg-(--color-bg-secondary)`}>
                {content}
              </Link>
            );
          }

          return (
            <button
              key={action.label}
              type="button"
              disabled
              aria-disabled="true"
              title="Coming soon"
              className={`${actionClassName} bg-[#F7F7F9] cursor-not-allowed`}>
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardQuickAction;
