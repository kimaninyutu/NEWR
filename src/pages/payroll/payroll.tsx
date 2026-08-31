import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useState } from "react";
import PayRuns from "./component/payruns/payruns";

const PayRoll = () => {
  useDocumentTitle("Rolla Business - PayRoll");
  const [tab, setTab] = useState<"overview" | "payrun" | "payments" | "reports">("overview");


  return (
    <>
      <div className="flex items-center border-b-2 border-[#DFDFEA]">
        <button
          className={`px-4 py-2 body-sm font-semibold text-base capitalize w-[50%]  ${tab === "overview" ? " text-(--color-icon-header) border-b-2 border-(--color-border-button-default)" : "text-(--color-text-caption)"} `}
          onClick={() => setTab("overview")}
        >
          Overview
        </button>
        <button
          className={`px-4 py-2 body-sm font-semibold text-base capitalize w-[50%]  ${tab === "payrun" ? " text-(--color-icon-header) border-b-2 border-(--color-border-button-default)" : "text-(--color-text-caption)"} `}
          onClick={() => setTab("payrun")}
        >
          Pay Runs
        </button>
        <button
          className={`px-4 py-2 body-sm font-semibold text-base capitalize w-[50%]  ${tab === "payments" ? " text-(--color-icon-header) border-b-2 border-(--color-border-button-default)" : "text-(--color-text-caption)"} `}
          onClick={() => setTab("payments")}
        >
          Payments
        </button>
        <button
          className={`px-4 py-2 body-sm font-semibold text-base capitalize w-[50%]  ${tab === "reports" ? " text-(--color-icon-header) border-b-2 border-(--color-border-button-default)" : "text-(--color-text-caption)"} `}
          onClick={() => setTab("reports")}
        >
          Reports
        </button>


      </div>
      {tab === "overview" && <div>Overview</div>}
      {tab === "payrun" && <PayRuns />}
      {tab === "payments" && <div>Payments</div>}
      {tab === "reports" && <div>Reports</div>}
    </>

  )
};

export default PayRoll;
