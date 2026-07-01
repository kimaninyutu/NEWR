import PublicPaymentPage from "@/pages/public-payment/public-payment";

export const publicPaymentRoute = [
  {
    path: "/invoice-payment/:token",
    element: <PublicPaymentPage />,
  },
];
