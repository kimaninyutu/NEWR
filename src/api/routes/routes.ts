import { useRoutes } from "react-router";
import { authRoute } from "./auth.route";
import { protectedRoutes } from "./protected.routes";
import { kybRoutes } from "./kyb.routes";
import { publicPaymentRoute } from "./public-payment.route";

export function Routes() {
  const routes = [...authRoute, ...kybRoutes, ...publicPaymentRoute, ...protectedRoutes];

  const element = useRoutes(routes);
  return element;
}
