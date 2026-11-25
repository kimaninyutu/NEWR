import { CurrencyFlag } from "@/pages/contractor-bills/shared/components";

// Emoji flags render as two letters on Windows, so the countries we hire in
// reuse the drawn currency flags and anything else falls back to the emoji.
const DRAWN: Record<string, string> = { CA: "CAD", US: "USD", GB: "GBP" };

export const CountryFlag = ({
  code,
  emoji,
}: {
  code: string;
  emoji?: string;
}) =>
  DRAWN[code] ? (
    <span className="[&>svg]:size-3.5">
      <CurrencyFlag currency={DRAWN[code]} />
    </span>
  ) : (
    <span aria-hidden>{emoji}</span>
  );
