import type { ReactNode } from "react";

interface StepLayoutProps {
  title: string;
  description: string;
  /** Rendered under the content, typically an `ActionFooter`. */
  footer?: ReactNode;
  children: ReactNode;
  descriptionClassName?: string;
}

/** Centred heading + content + footer shared by every setup step. */
export const StepLayout = ({ title, description, footer, children, descriptionClassName }: StepLayoutProps) => (
  <>
    <div className="mx-auto space-y-4 text-center">
      <h1 className="h5 text-[#1D1A27]">{title}</h1>
      <p className={descriptionClassName || "body-md text-[#363146] w-full mx-auto"}>{description}</p>
    </div>
    <div className="mt-9">{children}</div>
    {footer && <div className="mt-12">{footer}</div>}
  </>
);

/** White card that holds a step's form, centred under the heading. */
export const StepCard = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={`mx-auto w-full max-w-[584px] border border-[#EEEEF4] bg-white p-6 ${className}`}>
    {children}
  </div>
);
