import { useRoutes } from "react-router";
import { authRoute } from "./auth.route";
import { protectedRoutes } from "./protected.routes";

export function Routes() {
  const routes = [...authRoute, ...protectedRoutes];

  const element = useRoutes(routes);
  return element;
}
