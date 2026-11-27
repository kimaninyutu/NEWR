import type { ReactNode } from "react";
import Button from "@/components/shared/form/button";

interface ActionFooterProps {
  onBack: () => void;
  onPrimary: () => void;
  primaryLabel?: string;
  primaryDisabled?: boolean;
  /** Why the primary action failed, shown above the buttons. */
  error?: string;
  /** What the business can do about the error, shown under it. */
  errorAction?: ReactNode;
}

/** Centred "Back" + primary action pair that ends the setup and pay run screens. */
export const ActionFooter = ({
  onBack,
  onPrimary,
  primaryLabel = "Continue",
  primaryDisabled = false,
  error,
  errorAction,
}: ActionFooterProps) => (
  <div className="space-y-4">
    {error && (
      <p
        role="alert"
        className="whitespace-pre-line text-center body-sm text-(--color-text-error)">
        {error}
      </p>
    )}
    {error && errorAction && <div className="flex justify-center">{errorAction}</div>}
    <div className="flex items-center justify-center gap-8">
      <Button size="SMALL" color="WHITE" className="w-full max-w-[276px]" onClick={onBack}>
        Back
      </Button>
      <Button size="SMALL"
        className="w-full max-w-[276px] normal-case"
        disabled={primaryDisabled}
        onClick={onPrimary}>
        {primaryLabel}
      </Button>
    </div>
  </div>
);
