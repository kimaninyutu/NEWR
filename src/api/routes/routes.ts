import { useRoutes } from "react-router";
import { authRoute } from "./auth.route";
import { protectedRoutes } from "./protected.routes";
import { kybRoutes } from "./kyb.routes";

export function Routes() {
  const routes = [...authRoute, ...kybRoutes, ...protectedRoutes];

  const element = useRoutes(routes);
  return element;
}
