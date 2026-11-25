import { setupServer } from "msw/node";

// Features register their own handlers with server.use(...).
// No default responses: missing handlers must fail the test.
export const server = setupServer();
