import { useRoutes } from "react-router";
import { publicRoutes } from "./public.routes";
import { protectedRoutes } from "./protected.routes";

export function Routes() {
  const routes = [...publicRoutes, ...protectedRoutes];

  const element = useRoutes(routes);
  return element;
}
