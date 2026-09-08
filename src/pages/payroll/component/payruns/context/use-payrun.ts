import { useContext } from "react";
import PayrunContext from "./payrun-context";

export const usePayrun = () => {
  const context = useContext(PayrunContext);
  if (!context) {
    throw new Error("usePayrun must be used within a PayrunProvider");
  }
  return context;
};
