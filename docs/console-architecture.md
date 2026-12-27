# Console architecture

Console uses Vite, React 18, React Router, Redux Toolkit, TanStack Query, and JavaScript/JSX. It no longer uses a Next.js pages runtime.

## Source layout

```text
applications/console/
  index.html
  src/
    app/
      main.jsx
      App.jsx
      providers/
      router/
        index.jsx
        paths.js
        routes.jsx
      store/
        index.js
        rootReducer.js
        hooks.js
        middleware/
          telemetrySyncMiddleware.js
        selectors/
          index.js
          homesteadSelectors.js
          facilitiesSelectors.js
          resourceFlowSelectors.js
          managementSelectors.js
          uiSelectors.js
          tiaSelectors.js
        slices/
          index.js
          homesteadSlice.js
          facilitiesSlice.js
          resourceFlowSlice.js
          managementSlice.js
          uiSlice.js
          tiaSlice.js
    components/
      ui/
      layout/
      navigation/
      shared/
    features/
      activities/
      aquaculture/
      circular/
      cultivation/
      intelligence/
      inventory/
      livestock/
      management/
        components/
      map/
        components/
          isometric/
      microgrid/
      overview/
      production/
      resources/
      tia/
        components/
        hooks/
    constants/
    data/
    hooks/
    lib/
    services/
    styles/
    theme/
  tests/
  scripts/check-imports.cjs
```

`app/` owns startup, providers, routing (`router/`), and client state (`store/`). `features/` owns domain pages, drawers, and domain-specific components (including `map/components/`, `management/components/`, and `tia/`). `components/` holds reusable cross-feature layout, navigation, shared, and `ui/` primitives. `data/` groups static fixtures and options by domain; `lib/` holds reusable utilities (`utils.js`, `presentation.js`, `aquaculture.js`). All React component files use `.jsx` extensions.

## Routing and state

The route definitions live in `src/app/router/routes.jsx` and the browser router shell lives in `src/app/router/index.jsx`. Views are lazy loaded. The home route renders Overview; `/overview` redirects to home. Management routes render a shared layout with a domain tab; `/operations` is a compatibility redirect. Host production builds with a history fallback to `index.html` so direct navigation to nested routes works.

State is split cleanly by responsibility without custom React Contexts:
- **Client & UI State (Redux Toolkit)**: Managed via `src/app/store/` (`Provider` in `src/app/providers/AppProviders.jsx`) with domain-separated slices (`homesteadSlice`, `facilitiesSlice`, `resourceFlowSlice`, `managementSlice`, `uiSlice`, `tiaSlice`), matching memoized selectors in `src/app/store/selectors/`, typed-style wrapper hooks in `src/app/store/hooks.js`, and operational audit middleware in `src/app/store/middleware/telemetrySyncMiddleware.js`.
- **Server & Telemetry State (TanStack Query)**: Managed via `QueryClientProvider` in `src/app/providers/AppProviders.jsx` and domain hooks in `src/hooks/`.

## UI

Shared shadcn-style primitives use Radix, class-variance-authority and Tailwind utilities: button, badge, card, input, textarea, table, dropdown menu and tooltip. DataSourceBadge identifies the data source. Existing domain views still use MUI/Emotion; this refactor is not a complete replacement of MUI.

## API behavior

src/services/apiClient.js reads VITE_API_BASE_URL and unwraps successful data envelopes. ApiError exposes message, statusCode, code and details; a network failure has statusCode 0. Legacy top-level errors remain supported. SSE clients consume telemetry snapshots directly.

Explicit demo mode uses VITE_DEMO_MODE=true. Domain hooks and backend fallback behavior should still be reviewed when assessing whether a view represents persisted data. See [response contract](../applications/core/docs/api-response-contract.md).

## Validation

npm run lint --workspace terra-console checks local imports. npm test --workspace terra-console covers UI primitives, Redux Toolkit slices/selectors, shared helpers, and API client compatibility. npm run build:console creates the Vite production bundle. These checks do not replace browser interaction or accessibility testing.
