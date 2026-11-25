# Running and adding tests

The runner foundation is configured for existing and future features. Provider/store helpers are available; CI wiring is the next setup stage. Full feature coverage is incremental work.

Use Node 24 (the setup was verified on 24.19.0) and install dependencies with `npm ci`.

| Command | Purpose |
| --- | --- |
| `npm test` | Watch both suites |
| `npm run test:unit` | Run isolated rule tests once |
| `npm run test:integration` | Run collaborating frontend modules once |
| `npm run test:ci` | Run both suites and generate coverage |
| `npm run test:typecheck` | Typecheck tests, helpers, and imported application code |

Place `*.unit.test.ts` / `*.unit.test.tsx` and `*.integration.test.ts` / `*.integration.test.tsx` beside the feature. Both projects use jsdom and support the `@/` alias. Import `describe`, `it`, `expect`, and `vi` from Vitest explicitly.

For a unit example, see `src/utils/lib/wallet-limits.unit.test.ts`. For a React interaction → request hook → Axios → HTTP response example, see `src/api/hooks/useRequest.integration.test.tsx`. That example uses a small test component; it does not verify the production Redux/API singleton wiring.

Integration tests import `server` from `@/test/mocks/server`, then register feature-specific handlers using `server.use(http.get(...))` or the appropriate method. The server starts and stops automatically, resets handlers between tests, and rejects unhandled frames using MSW 3's `onUnhandledFrame` option. No shared success handlers are installed, so each test declares the responses it needs.

Use `userEvent.setup()` for interaction and accessible role/label queries for assertions. Shared cleanup unmounts React trees, clears browser storage, and restores real timers. Vitest restores spies and stubbed environment/global values. Do not run concurrent tests that mutate storage, timers, or server handlers in the same file.

The environment uses synthetic configuration and a reserved `https://api.rolla.test` API URL. jsdom uses the same origin so Axios's browser adapter can exercise mocked HTTP without cross-origin browser behavior. Tests must not access deployed APIs or rely on local secrets. Register explicit handlers for any additional endpoints.

Coverage includes untested application files; low initial coverage is expected. Reports are written to `coverage/`, including an HTML report at `coverage/index.html`. Thresholds are intentionally deferred until meaningful coverage exists.

Tests and helpers are excluded from the production TypeScript project and checked separately with `tsconfig.test.json`. When adding a feature, cover independent rules with unit tests and observable collaboration with integration tests; extend shared infrastructure only when reuse is needed.

## Shared feature helpers

Use `renderWithProviders(ui, { preloadedState, initialEntries })` from `@/test/render` for integration tests needing Redux, routing, toast, or modal context. It returns Testing Library utilities, `store`, and `user`. `preloadedState` accepts partial auth/business slices; `initialEntries` defaults to `["/"]`. Wrap the UI in a feature's FormProvider when needed.

```tsx
const { user, store } = renderWithProviders(<Feature />, {
  preloadedState: { auth: makeAuthState(), business: makeBusinessState() },
  initialEntries: ["/feature"],
});
await user.click(screen.getByRole("button", { name: "Submit" }));
```

Each integration test receives a fresh nonpersistent store before it runs. The setup binds the existing store module imports to this store, so services and rendered components share state while real reducers and Axios interceptors execute. Do not mock selectors, dispatch, or services. Call `resetTestStore(state)` before a service-only test; call `getTestStore()` to inspect its state. Avoid replacing the store after mounting a component; render a single provider tree per test and use dispatch to change its state.

Production continues to construct a persisted singleton through `createPersistedStore`; tests use `createAppStore`. Dedicated persistence tests can explicitly construct a persisted store and manage its persistor lifecycle. Do not import the production bootstrap or `WrapperMain` in ordinary feature tests.

Factories under `src/test/factories` create fresh user/auth, business, and wallet data with typed overrides. For an existing reusable login response, register `server.use(loginSuccessHandler())` from `@/test/mocks/handlers/auth`; no handler is registered implicitly. Add further domain factories and handlers only as features need them.

A session that ends (expired or idle) goes through `expireSession` in `@/utils/lib/session`; assert its effects on the store (`auth.sessionExpired`) and the `SESSION_ENDED_KEY` broadcast in localStorage rather than the full-page redirect, which jsdom doesn't perform. Ordinary React Router navigation is exercised through MemoryRouter. See `src/utils/lib/api.integration.test.tsx` and `src/api/routes/protect-route.integration.test.tsx` for examples of real API/store wiring and guarded navigation.
