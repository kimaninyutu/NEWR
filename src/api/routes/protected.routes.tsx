import InvoiceDetails from "@/pages/invoices/invoice/invoice-details";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import DashboardPage from "@/pages/dashboard/dashboard";
import InvoicesPage from "@/pages/invoices/invioces";
import NewInvoice from "@/pages/invoices/invoice/components/new-invioce/new-invioce";
import { NotFound } from "@/pages/404-page/notfound";
import Accounts from "@/pages/accounts/accounts";
import WalletDetails from "@/pages/accounts/wallet-details";
import WalletSetup from "@/pages/accounts/wallet-setup";
import SendMoney from "@/pages/send-money/send-money";
import Swap from "@/pages/swap/swap";
import ProtectBusinessRoute from "./protect-business-route";
import Transactions from "@/pages/transactions/transactions";
import PayRoll from "@/pages/payroll/payroll";
import { Outlet } from "react-router";
import { PayrunProvider } from "@/pages/payroll/component/payruns/context/payrun-context";
import { EditPayRun } from "@/pages/payroll/component/payruns/edit/edit-pay-run";
import { PayRunCalendar } from "@/pages/payroll/component/payruns/calendar/pay-run-calendar";

export const protectedRoutes = [
  {
    element: (
      <ProtectBusinessRoute>
        <DashboardLayout />
      </ProtectBusinessRoute>
    ),
    children: [
      {
        path: "/",
        element: <DashboardPage />,
      },
      {
        path: "/invoices",
        element: <InvoicesPage />,
      },
      {
        path: "/invoices/create",
        element: <NewInvoice />,
      },
      {
        path: "/invoices/:id/edit",
        element: <NewInvoice />,
      },
      {
        path: "/invoices/:id",
        element: <InvoiceDetails />,
      },

      {
        path: "/accounts",
        element: <Accounts />,
      },
      {
        path: "/wallets/setup",
        element: <WalletSetup />,
      },
      {
        path: "/wallet/:id",
        element: <WalletDetails />,
      },
      {
        path: "/wallet/:id/send-fund",
        element: <SendMoney />,
      },
      {
        path: "/swap",
        element: <Swap />,
      },
      {
        path: "/transactions",
        element: <Transactions />,
      },
      {
        element: (
          <PayrunProvider>
            <Outlet />
          </PayrunProvider>
        ),
        children: [
          {
            path: "/payroll",
            element: <PayRoll />,
          },
          {
            path: "/payroll/pay-runs/edit",
            element: <EditPayRun />,
          },
          {
            path: "/payroll/pay-runs/calendar",
            element: <PayRunCalendar />,
          },
        ],
      },
    ],
  },

  {
    path: "*",
    element: <NotFound />,
  },
];
