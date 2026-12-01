# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Deployment

Production builds default to the deployed backend origin in `.env.production`.
You can override it with `VITE_API_URL` in the frontend hosting provider, using
the backend's public origin without `/api`. Vite embeds this value at build
time, so rebuild and redeploy the frontend after changing it. The
development-only default is `http://localhost:3000`; production does not fall
back to a visitor's localhost.

Set the backend's `FRONTEND_URL` to the exact deployed frontend origin so its
credentialed CORS requests are allowed. Production auth cookies use
`SameSite=None; Secure` for separate frontend/backend sites, and the backend
allows only the configured frontend origin in production. A custom shared
domain is preferable if a browser blocks third-party cookies.
