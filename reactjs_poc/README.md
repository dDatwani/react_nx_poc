# React and Express POC

The Express host uses `renderToPipeableStream` to return the page. It loads the federated product list from the remote's server container for `/catalog`. The browser hydrates that page with `hydrateRoot`, loads the reports remote for `/reports`, and opens the product dialog in `#modal-root`. The host uses local React state.

Install from the [workspace root](../README.md), then run `npx nx dev reactjs_poc`. Development uses incremental esbuild and webpack rebuilds. The app server restarts when its server bundle changes. Reload the browser to see updates.

| Variable                | Service | Purpose                                                                                                                                    |
| ----------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `HOST_PORT`             | Host    | Host port. Defaults to `3420`.                                                                                                             |
| `REMOTE_PORT`           | Remote  | Remote port. Defaults to `3421`. When running the combined dev command, the host also uses it as the fallback origin port.                 |
| `CATALOG_REMOTE_ORIGIN` | Host    | Remote origin used for federation. Defaults to `http://127.0.0.1:3421` in production. Set it to the remote's public origin when deploying. |
| `BIND_ADDRESS`          | Both    | Listen address. Defaults to `127.0.0.1`; use `0.0.0.0` when the service must listen on all interfaces.                                     |

Open `/component-lab` on the host to try the shared shadcn components and React Hook Form validation. The [workspace guide](../README.md#starter-components-and-form-demo) has the component and form API details.

## Single sign-on

Open `/account` on the host to see the shared `SsoButton` from `@react-nx-poc/ui`. Express handles sign-in, callback, and sign-out at `/api/auth/*` and renders the account before hydration. Copy or merge the [local environment example](./apps/host/.env.example) to enable development Keycloak. For production, set `SSO_MODE=oidc` and supply the client issuer, credentials, and public host origin through the host environment. See the [workspace SSO guide](../README.md#single-sign-on) for the realm, test, and complete production settings.

## Verify and run a production build locally

From the workspace root, run `npx nx run reactjs_poc:typecheck` for TypeScript and `npx nx e2e reactjs_poc` for Playwright. See the [workspace test instructions](../README.md#run-checks-and-tests) for installing Chromium and freeing the test ports.

To run production locally, build the POC, then start the remote and host in separate terminals.

```sh
npx nx build reactjs_poc
npm run start:remote --workspace reactjs_poc
npm run start:host --workspace reactjs_poc
```
