import Button from "@/components/shared/form/button";

interface ActionFooterProps {
  onBack: () => void;
  onPrimary: () => void;
  primaryLabel?: string;
  primaryDisabled?: boolean;
}

/** Centred "Back" + primary action pair that ends the setup and pay run screens. */
export const ActionFooter = ({
  onBack,
  onPrimary,
  primaryLabel = "Continue",
  primaryDisabled = false,
}: ActionFooterProps) => (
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
);
