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
import SettingPage from "@/pages/settings/settings-page";
import PublicRoute from "./public-route";
import SessionExpiredPage from "@/pages/auth/feedbacks/session-expired";
import { Navigate } from "react-router";

export const protectedRoutes = [
  {
    // Keep the dashboard shell available after the expired session is cleared.
    element: (
      <PublicRoute>
        <DashboardLayout />
      </PublicRoute>
    ),
    children: [
      {
        path: "/session-expired",
        element: <SessionExpiredPage />,
      },
    ],
  },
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
        path: "/dashboard",
        element: <Navigate to="/" replace />,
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
        path: "/settings",
        element: <SettingPage />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
];
