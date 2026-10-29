import type { ReactNode } from "react";

interface TwoFaModalShellProps {
  title: string;
  showClose?: boolean;
  onClose: () => void;
  maxWidth?: string;
  children: ReactNode;
}

const TwoFaModalShell = ({
  title,
  showClose = true,
  onClose,
  maxWidth = "max-w-[350px]",
  children,
}: TwoFaModalShellProps) => {
  return (
    <div
      className={`flex w-full flex-col rounded-md bg-white shadow-xl ${maxWidth}`}>
      <div className="flex shrink-0 items-center justify-between px-6 pt-6">
        <h3 className="body-md font-semibold text-(--color-text-heading)">
          {title}
        </h3>
        {showClose && (
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 ml-4 shrink-0">
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path
                d="M10.833 0.833984L0.833008 10.834M0.833008 0.833984L10.833 10.834"
                stroke="#F04C4C"
                strokeWidth="1.66667"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
      <div className="overflow-y-auto">{children}</div>
    </div>
  );
};

export default TwoFaModalShell;
