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
import OnboardingPage from "@/pages/onboarding/onboarding-page";
import EmployeeOnboardingPage from "@/pages/onboarding/employee/employee-onboarding-page";
import ContractorOnboardingPage from "@/pages/onboarding/contractor/contractor-onboarding-page";
import BulkImportPage from "@/pages/onboarding/contractor/bulk-import-page";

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
        path: "/settings",
        element: <SettingPage />,
      },
      {
        path: "/onboarding",
        element: <OnboardingPage />,
      },
      {
        path: "/employee-onboarding",
        element: <EmployeeOnboardingPage />,
      },
      {
        path: "/contractor-onboarding",
        element: <ContractorOnboardingPage />,
      },
      {
        path: "/contractor-onboarding/import",
        element: <BulkImportPage />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
];
