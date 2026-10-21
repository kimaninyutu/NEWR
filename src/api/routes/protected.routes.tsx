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
import TeamsPage from "@/pages/teams/teams";
import CreateTeams from "@/pages/teams/create-teams";
import RollaEntityPage from "@/pages/teams/features/rolla-entity/rollaEntity-page";
import CompanyEntityPage from "@/pages/teams/features/company-entity/companyEntity-page";
import ContractorPage from "@/pages/teams/features/contractor/contractor-page";
import MemberDetails from "@/pages/teams/member/member-details";
import TeamsOnboarding from "@/pages/teams-onboarding/teams-onboarding";
import OnboardingDetails from "@/pages/teams-onboarding/onboarding-details";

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
        path: "/teams",
        element: <TeamsPage />,
      },
      {
        path: "/teams/:id",
        element: <MemberDetails />,
      },
      {
        path: "/teams/create",
        element: <CreateTeams />,
      },
      {
        path: "/teams/create/entity",
        element: <CreateTeams />,
      },
      {
        path: "/teams/create/contractor",
        element: <CreateTeams />,
      },
      {
        path: "/teams/create/contractor/individual",
        element: <ContractorPage contractorType="individual" />,
      },
      {
        path: "/teams/create/contractor/business",
        element: <ContractorPage contractorType="business" />,
      },
      {
        path: "/teams/create/contractor/:id",
        element: <ContractorPage />,
      },
      {
        path: "/teams/create/rolla",
        element: <RollaEntityPage />,
      },
      {
        path: "/teams/create/rolla/:id",
        element: <RollaEntityPage />,
      },
      {
        path: "/teams/create/company",
        element: <CompanyEntityPage />,
      },
      {
        path: "/teams/create/company/:id",
        element: <CompanyEntityPage />,
      },
      {
        path: "/teams/rolla-entity",
        element: <RollaEntityPage />,
      },
      {
        path: "/onboarding",
        element: <TeamsOnboarding />,
      },
      {
        path: "/onboarding/:id",
        element: <OnboardingDetails />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
];
