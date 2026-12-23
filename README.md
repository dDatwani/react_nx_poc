# React Nx POC

This monorepo has three Nx projects and one npm lockfile.

| Nx project    | Directory                    | What it demonstrates                                                                                                               |
| ------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `nextjs_poc`  | [nextjs_poc](./nextjs_poc)   | Next.js Pages Router with SSR, browser-only rendering, Module Federation, a React portal, Redux Toolkit, and Jest.                 |
| `reactjs_poc` | [reactjs_poc](./reactjs_poc) | React and Express with streaming SSR, hydration, browser-only rendering, Module Federation, a React portal, and local React state. |
| `ui`          | [packages/ui](./packages/ui) | The shared React 19 design system with shadcn components, CSS tokens, and Storybook.                                               |

Each POC has a host and a remote service. Both import components from `@react-nx-poc/ui`. npm workspaces link the library locally, and Nx builds it before the applications. A separate React 19 app can install the library and use the same imports without setting up Module Federation.

## Get started

Use Node.js 24. Run these commands from `react_nx_poc`, the folder containing `nx.json`.

```sh
node --version
npm ci
npx nx show projects
npx nx show project ui
```

`npx nx` uses the workspace's installed Nx version. A **target** is a task such as `build`, `test`, or `storybook`. Use `npx nx run PROJECT:TARGET` to run one target, or `npx nx run-many` to run it across several projects. For example, `npx nx build ui` is shorthand for `npx nx run ui:build`. [Nx CLI reference](https://nx.dev/docs/reference/nx-commands)

## Run locally

Run each command in its own terminal. Ctrl+C stops the corresponding development servers.

```sh
npx nx dev nextjs_poc
npx nx dev reactjs_poc
npx nx run ui:storybook
```

The equivalent npm shortcuts are `npm run dev:next`, `npm run dev:react`, and `npm run storybook`.

| Service        | URL                                                            |
| -------------- | -------------------------------------------------------------- |
| Next.js host   | [http://127.0.0.1:3400/catalog](http://127.0.0.1:3400/catalog) |
| Next.js remote | [http://127.0.0.1:3401](http://127.0.0.1:3401)                 |
| React host     | [http://127.0.0.1:3420/catalog](http://127.0.0.1:3420/catalog) |
| React remote   | [http://127.0.0.1:3421](http://127.0.0.1:3421)                 |
| Storybook      | [http://127.0.0.1:6206](http://127.0.0.1:6206)                 |

Open `/catalog` to see server-rendered products. Select **View Desk lamp** to open the dialog in `#modal-root`. Open `/reports` to see the browser load the report from the remote. Next.js reloads on source edits. The React POC watches source files and rebuilds the changed bundles. Refresh its browser tab to see updates.

## Light and dark themes

Use **Color theme** in either host's header to choose **System**, **Light**, or **Dark**. System follows the browser or operating system preference. Each host remembers the choice in that browser. An inline script in the document head restores the active mode before the app hydrates.

Edit both palettes in [tokens.css](./packages/ui/src/styles/tokens.css). The UI build includes them in `@react-nx-poc/ui/styles.css`. Components, federated widgets, and dialogs share the palette set by `data-theme` on the document root. Run `npx nx build ui` after a token change to update the stylesheet used by both hosts.

In Storybook, choose **Theme** in the toolbar to preview components in light or dark. See the [UI package theme guide](./packages/ui/README.md#theme-your-app) for using the tokens and the controlled switcher in another app.

## Starter components and form demo

Open the Component Lab at [Next.js on port 3400](http://127.0.0.1:3400/component-lab) or [React and Express on port 3420](http://127.0.0.1:3420/component-lab). Both hosts render the form on the server and hydrate it in the browser. Submit the empty form to see validation errors, then fill it in to inspect the values or use **Reset** to clear them.

The starter set reuses shadcn Card and Dialog and includes Widget, Sidebar, Spinner, Input, Textarea, Checkbox, Radio Group, Select, and a Date Picker built with the shadcn Calendar and React DayPicker. The **Form controls** and **Dashboard components** sections of Storybook show the controls and combinations.

Use **React Hook Form** for app-level form state and validation. Use `register` for native inputs and `Controller` for controls that take a value and a change callback. Add Zod with `zodResolver` if the app needs a reusable schema. The published UI package uses standard props so each consumer can choose its own form library. [shadcn React Hook Form guide](https://ui.shadcn.com/docs/forms/react-hook-form) · [React Hook Form resolvers](https://github.com/react-hook-form/resolvers)

The [UI package guide](./packages/ui/README.md#use-the-form-controls) lists the public imports, value formats, and validation examples. The shared demo lives in [examples/component-lab.tsx](./examples/component-lab.tsx).

## Create a shared component with Nx

Use the [workspace generator](./tools/ui-generators) for components that belong in the npm package. For a component used by a single host or remote, put it in that application's `src/components` folder.

1. Preview the files. Replace `status-label` with your component's kebab-case name.

   ```sh
   npx nx g ./tools/ui-generators:component status-label --dry-run
   ```

2. Generate the files.

   ```sh
   npx nx g ./tools/ui-generators:component status-label
   ```

   This creates `packages/ui/src/components/status-label.tsx` and `status-label.stories.tsx`. It also registers `StatusLabel` in `packages/ui/src/index.ts` and adds the `@react-nx-poc/ui/components/status-label` subpath to the package manifest.

3. Implement the component and update its story. Run Storybook to review it under **Design system**.

   ```sh
   npx nx run ui:storybook
   ```

4. Check types and build the library before using the new export in either app.

   ```sh
   npx nx run ui:typecheck
   npx nx build ui
   ```

   ```tsx
   import { StatusLabel } from "@react-nx-poc/ui";

   export function ProductStatus() {
     return <StatusLabel>In stock</StatusLabel>;
   }
   ```

   Either app can also import from `@react-nx-poc/ui/components/status-label`. If an app dev server is already running and still shows the old package, restart it. Edit shared theme variables in [globals.css](./packages/ui/src/styles/globals.css).

### Add an existing shadcn component

Use the shadcn CLI to download a registry component to the shared UI project. This example adds Input. [shadcn CLI reference](https://ui.shadcn.com/docs/cli)

```sh
npx shadcn@latest add input --cwd packages/ui --dry-run
npx shadcn@latest add input --cwd packages/ui
```

In the generated library file, use relative imports with the emitted `.js` extension. For example, import `cn` from `../lib/utils.js` to use the library’s shared utility. The UI build emits JavaScript that external apps can resolve without the workspace alias.

Register the existing file with Nx and build the library. The generator adds its named exports to the package and keeps the existing implementation. Add a corresponding `.stories.tsx` file to document its props and examples.

```sh
npx nx g ./tools/ui-generators:component input --existing --dry-run
npx nx g ./tools/ui-generators:component input --existing
npx nx build ui
```

## Run checks and tests

| Goal                                             | Command                        |
| ------------------------------------------------ | ------------------------------ |
| Type-check the shared UI library                 | `npx nx run ui:typecheck`      |
| Type-check all three projects                    | `npx nx run-many -t typecheck` |
| Lint the Next.js POC                             | `npx nx lint nextjs_poc`       |
| Run Jest tests for the Next.js POC               | `npx nx test nextjs_poc`       |
| Run type checks, Next.js lint, and Jest together | `npm run check`                |

The Jest tests live in [the Next.js host](./nextjs_poc/apps/host/src). Both POCs have Playwright browser tests. Install Chromium once, stop the dev servers on the test ports, and run the tests from the workspace root.

```sh
npx playwright install chromium
npx nx e2e nextjs_poc
npx nx e2e reactjs_poc
```

Run both suites together with `npx nx run-many -t e2e -p nextjs_poc reactjs_poc`. To use an installed Chrome browser, prefix the command with `PLAYWRIGHT_CHROMIUM_CHANNEL=chrome`. Nx builds the selected POCs before Playwright starts their production servers. The tests verify server-rendered product HTML, browser-loaded reports, the product dialog, and the Component Lab form on both hosts.

## Build and package

| Goal                              | Command                                       | Output                                                                                              |
| --------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Build the shared library          | `npx nx build ui`                             | `packages/ui/dist` with JavaScript, types, and CSS                                                  |
| Build the Next.js host and remote | `npx nx build nextjs_poc`                     | `nextjs_poc/apps/*/.next`                                                                           |
| Build the React host and remote   | `npx nx build reactjs_poc`                    | `reactjs_poc/apps/*/dist`                                                                           |
| Build all three projects          | `npx nx run-many -t build` or `npm run build` | All application and library build outputs                                                           |
| Build static Storybook            | `npx nx run ui:build-storybook`               | `packages/ui/storybook-static`                                                                      |
| Create the npm tarball            | `npx nx run ui:pack`                          | `react-nx-poc-ui-0.1.0.tgz` at the workspace root, with the current package version in the filename |

Nx runs the shared UI build before building either app. See [Next.js](./nextjs_poc/README.md) for local production and Render steps, [React and Express](./reactjs_poc/README.md) for production startup, and the [UI package guide](./packages/ui/README.md) for installing the tarball in another project and publishing it under your team's npm scope.

## Single sign-on

Each host owns its Account screen and auth routes. The [Next.js page](./nextjs_poc/apps/host/src/pages/account.tsx) serves the account through the Pages Router. The [React account view](./reactjs_poc/apps/host/src/AccountPage.tsx) is rendered by the [Express host](./reactjs_poc/apps/host/src/server.tsx). Both render [`SsoButton`](./packages/ui/README.md#use-the-sso-button) from the UI package with the current session status and the host's login and logout URLs. Their shared [server-side OIDC helper](./sso/server.ts) reads the environment and manages login, callback, and session handling.

The [Next.js account](http://127.0.0.1:3400/account) and [React and Express account](http://127.0.0.1:3420/account) use the same OpenID Connect flow. Each host exchanges the authorization code on its server with PKCE, state, and nonce checks. It issues its own encrypted, `HttpOnly` application cookie and renders the account from that cookie on the server. The cookie stores display identity for one hour. Access, refresh, and ID tokens are kept out of the cookie and browser code. The public catalog, reports, and Component Lab still work with SSO disabled. [OpenID Client](https://github.com/panva/openid-client) · [Session management](https://github.com/vvo/iron-session)

### Run local Keycloak

1. From the workspace root, start the local provider. The Compose service listens on loopback port `8480` and imports the [development realm](./keycloak/react-nx-poc-realm.json) with both client registrations.

   ```sh
   docker compose up -d keycloak
   ```

   Wait for the [OIDC discovery document](http://127.0.0.1:8480/realms/react-nx-poc/.well-known/openid-configuration) to respond. For machines without Docker, use the [Keycloak server download](https://www.keycloak.org/downloads). Copy the realm to your local Keycloak installation's `data/import/` and start that installation with `bin/kc.sh start-dev --import-realm --http-host=127.0.0.1 --http-port=8480 --hostname=http://127.0.0.1:8480`. [Keycloak realm import guide](https://www.keycloak.org/server/importExport)

2. Copy each host's development example if it has no `.env.local`. If you already have one, add its SSO settings from the example.

   ```sh
   cp -n nextjs_poc/apps/host/.env.example nextjs_poc/apps/host/.env.local
   cp -n reactjs_poc/apps/host/.env.example reactjs_poc/apps/host/.env.local
   ```

   Both hosts read their own `.env.local`. Use `127.0.0.1` with the ports in the examples so the browser URLs match Keycloak's registered redirects. These registrations and credentials are for the local demo.

3. Run `npx nx dev nextjs_poc` and `npx nx dev reactjs_poc` in separate terminals. Open the [Next.js account](http://127.0.0.1:3400/account) and choose **Sign in with SSO**. Use username `sso-demo` and password `sso-demo-local`.

4. In the same browser, visit the [React and Express account](http://127.0.0.1:3420/account) and choose **Sign in with SSO**. Keycloak recognizes the provider session and returns you to the second app without a second password prompt. Reload either account to see the host restore its session on the server.

Choose **Sign out** to clear that app's session. Local Keycloak then asks you to confirm provider logout. Each host's application cookie is independent. An app that already created a session stays signed in until its own sign-out or expiry. Coordinated session revocation or back-channel logout can be added if required for production.

### Configure a client provider in production

Set environment variables **on each host service**. Use a separate confidential web client per host at the client's OIDC provider. The remote services can run without SSO credentials. On Render, enter these settings under the host service's Environment settings. The host reads them at runtime. Use the same UI package build in both environments.

| Setting                                 | Production value                                                                                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SSO_MODE`                              | `oidc` for a client-supplied OIDC provider. Use `off` to disable sign-in. SSO is off by default.                                                       |
| `SSO_ISSUER`                            | The client's HTTPS issuer URL from its OIDC discovery metadata.                                                                                        |
| `SSO_BASE_URL`                          | This host's public HTTPS origin.                                                                                                                       |
| `SSO_CLIENT_ID` and `SSO_CLIENT_SECRET` | Credentials for this host's confidential OIDC web client. Keep the secret on the host server.                                                          |
| `SSO_SESSION_PASSWORD`                  | A distinct random secret of at least 32 characters per host. Generate it with `openssl rand -hex 32`. Use the same value across replicas of that host. |
| `SSO_TOKEN_ENDPOINT_AUTH`               | `client_secret_basic` by default. Set `client_secret_post` if the provider registration requires it.                                                   |
| `SSO_PROVIDER_LOGOUT`                   | Defaults to `false` in OIDC mode. Set `true` if the provider supports RP-initiated logout using the client ID and a registered post-logout redirect.   |

Register the exact redirect `https://<host>/api/auth/callback` for each client and enable Authorization Code with PKCE S256 and the `openid profile` scopes. If provider logout is enabled, also register `https://<host>/account` as a post-logout redirect. The provider must support standard OIDC discovery. A client using SAML or a different token-endpoint authentication method needs a compatible adapter or an OIDC broker.

### Test SSO

With local Keycloak running, stop the dev servers on ports `3400` and `3420`, and run the following from the root. The test uses the checked-in local settings and starts production builds of both hosts.

```sh
npx playwright install chromium
npm run test:sso
```

If you already have Chrome installed, run `PLAYWRIGHT_CHROMIUM_CHANNEL=chrome npm run test:sso`. The suite verifies one Keycloak sign-in across both hosts, restored server-side sessions, and sign-out. Stop the local provider with `docker compose stop keycloak`.
