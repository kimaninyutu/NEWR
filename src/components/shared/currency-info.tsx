import { CADIcon, EURIcon, GBPIcon, NGNIcon, USDIcon } from "@/components/shared/icons";

export const CurrencyIcon = ({ currency }: { currency: string }) => {
  switch (currency) {
    case "NGN":
      return <NGNIcon />;
    case "CAD":
      return <CADIcon />;
    case "USD":
      return <USDIcon />;
    case "EUR":
      return <EURIcon />;
    case "GBP":
      return <GBPIcon />;
    default:
      return null;
  }
};
