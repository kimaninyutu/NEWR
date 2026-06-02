import InvoiceDetails from "@/pages/invoices/invoice/invoice-details";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import DashboardPage from "@/pages/dashboard/dashboard";
import InvoicesPage from "@/pages/invoices/invioces";
import NewInvoice from "@/pages/invoices/invoice/components/new-invioce/new-invioce";
import { NotFound } from "@/pages/404-page/notfound";
import ProtectBusinessRoute from "./protect-business-route";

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
        path: "/invoices/:id",
        element: <InvoiceDetails />,
      },
     
    ],
  },

  {
    path: "*",
    element: <NotFound />,
  },
];
