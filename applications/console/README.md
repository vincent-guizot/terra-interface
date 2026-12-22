# Terra Interface Console (`applications/console`)

React 18 + Vite 5 + React Router v6 (`createBrowserRouter`) + Redux Toolkit + TanStack Query + Tailwind CSS v4 + MUI v5 frontend console for Terra Interface Home OS.

## Folder Structure

```text
applications/console/
  src/
    app/          # Providers, Redux store & slices
    routes/       # createBrowserRouter router entry
    constants/    # App metadata, roles, pagination & route constants
    services/     # Unified API client (api.js, apiClient.js) & domain services
    hooks/        # Custom React Query & SSE telemetry hooks
    components/   # Shared primitives, layout, isometric map & Tia AI assistant
    features/     # Domain pages and operational drawers
    styles/       # Global Tailwind CSS styles
  tests/          # UI & API client unit tests
```

## Scripts

```sh
npm run dev       # Start Vite dev server
npm run build     # Production build to dist/
npm run lint      # Verify module imports
npm test          # Run UI and API client tests
```
