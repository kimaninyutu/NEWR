import { teamRoutes } from "@/utils/lib/hiring-navigation";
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
import RollaEntityPage from "@/pages/teams/features/rolla-entity/rolla-entity-page";
import CompanyEntityPage from "@/pages/teams/features/company-entity/company-entity-page";
import ContractorPage from "@/pages/teams/features/contractor/contractor-page";
import BulkContractorPage from "@/pages/teams/features/contractor/bulk-contractor-page";
import MemberDetails from "@/pages/teams/member/member-details";
import TeamsOnboarding from "@/pages/teams-onboarding/teams-onboarding";
import OnboardingDetails from "@/pages/teams-onboarding/onboarding-details";
import Transactions from "@/pages/transactions/transactions";
import SettingPage from "@/pages/settings/settings-page";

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
        path: teamRoutes.list,
        element: <TeamsPage />,
      },
      {
        path: teamRoutes.member,
        element: <MemberDetails />,
      },
      {
        path: teamRoutes.create,
        element: <CreateTeams />,
      },
      {
        path: teamRoutes.selectEntity,
        element: <CreateTeams />,
      },
      {
        path: teamRoutes.selectContractor,
        element: <CreateTeams />,
      },
      {
        path: teamRoutes.individualContractor,
        element: <ContractorPage contractorType="individual" />,
      },
      {
        path: teamRoutes.bulkContractors,
        element: <BulkContractorPage />,
      },
      {
        path: teamRoutes.businessContractor,
        element: <ContractorPage contractorType="business" />,
      },
      {
        path: teamRoutes.contractorDraft,
        element: <ContractorPage />,
      },
      {
        path: teamRoutes.rollaEntity,
        element: <RollaEntityPage />,
      },
      {
        path: teamRoutes.rollaDraft,
        element: <RollaEntityPage />,
      },
      {
        path: teamRoutes.companyEntity,
        element: <CompanyEntityPage />,
      },
      {
        path: teamRoutes.companyDraft,
        element: <CompanyEntityPage />,
      },
      {
        path: teamRoutes.legacyRollaEntity,
        element: <RollaEntityPage />,
      },
      {
        path: teamRoutes.onboarding,
        element: <TeamsOnboarding />,
      },
      {
        path: teamRoutes.onboardingDetails,
        element: <OnboardingDetails />,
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
