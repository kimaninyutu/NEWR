import { NavLink, Outlet, useLocation } from "react-router";
import useDocumentTitle from "@/utils/hooks/useDocuments";
import { useSelector } from "react-redux";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { billsRoutes } from "./routes";

export default function BillsLayout() {
  useDocumentTitle("Rolla Business - Contractors");
  const businessId = useSelector(selectBusinessId);
  const { pathname } = useLocation();
  const paymentActive =
    pathname === billsRoutes.pay || pathname.startsWith(billsRoutes.payments);
  return (
    <div key={businessId}>
      <div className="mx-auto -mt-2 w-full max-w-[1440px] pb-10 body-sm text-(--color-text-body) md:-mt-8 [&_button]:normal-case [&_label]:normal-case">
        <nav
          aria-label="Contractor bills"
          className="mb-8 grid grid-cols-3 border-b border-(--color-primary)"
        >
          {[
            { label: "Overview", to: billsRoutes.overview, end: true },
            { label: "Contracts", to: billsRoutes.contracts },
            { label: "Payments", to: billsRoutes.payments },
          ].map((tab) => (
            <NavLink
              key={tab.label}
              end={tab.end}
              to={tab.to}
              className={({ isActive }) =>
                `-mb-px border-b-2 py-4 text-center body-sm ${(tab.label === "Payments" && paymentActive) || (tab.label !== "Payments" && isActive) ? "border-(--color-text-active) font-medium text-(--color-text-heading)" : "border-transparent text-(--color-text-caption)"}`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
        <Outlet key={pathname} />
      </div>
    </div>
  );
}
