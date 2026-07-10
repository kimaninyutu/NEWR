import KybPage from "@/pages/kyb/kyb-page";
import KybReviewPage from "@/pages/kyb/kyb-review-page";
import ProtectRoute from "./protect-route";
import { Outlet } from "react-router";

export const kybRoutes = [
  {
    path: "auth", 
    element: (
      <ProtectRoute>
        <Outlet />
      </ProtectRoute>
    ),
    children: [
      {
        path: "kyb",
        element: <KybPage />,
      },
      {
        path: "kyb-review",
        element: <KybReviewPage />,
      },
    ],
  },
];
