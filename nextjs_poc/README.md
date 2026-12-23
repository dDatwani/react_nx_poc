# Next.js POC

The Pages Router host redirects `/` to `/catalog`. It renders the federated product list on the server for `/catalog` and loads the federated report in the browser for `/reports`. The product dialog mounts into `#modal-root` after hydration. Saved products use Redux Toolkit in the host.

Install from the [workspace root](../README.md), then run `npx nx dev nextjs_poc`. The host runs on port `3400` and the remote on `3401` by default.

| Variable                            | Service         | Purpose                                                                                                                                                     |
| ----------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_POC_HOST_PORT`                | Host            | Local host port. Defaults to `3400`.                                                                                                                        |
| `NEXT_POC_REMOTE_PORT`              | Remote and host | Local remote port. Defaults to `3401`. The host uses it if no remote origin is set.                                                                         |
| `NEXT_PUBLIC_CATALOG_REMOTE_ORIGIN` | Host            | Remote URL compiled into the host build. Use the remote service's public HTTPS origin for deployment. See [the host env example](./apps/host/.env.example). |

The application keeps its existing Pages Router and webpack versions for compatibility with `@module-federation/nextjs-mf`.

Open `/component-lab` on the host to try the shared shadcn components and React Hook Form validation. The [workspace guide](../README.md#starter-components-and-form-demo) has the component and form API details.

## Single sign-on

Open `/account` on the host to see the shared `SsoButton` from `@react-nx-poc/ui`. The Pages Router handles sign-in, callback, and sign-out at `/api/auth/*` and renders the account with `getServerSideProps`. Copy or merge the [local environment example](./apps/host/.env.example) to enable development Keycloak. For production, set `SSO_MODE=oidc` and supply the client issuer, credentials, and public host origin through the host environment. See the [workspace SSO guide](../README.md#single-sign-on) for the realm, test, and complete production settings.

## Verify and run a production build locally

From the workspace root, run `npx nx test nextjs_poc` for Jest and `npx nx e2e nextjs_poc` for Playwright. See the [workspace test instructions](../README.md#run-checks-and-tests) for installing Chromium and freeing the test ports.

To run production locally, build the POC, then start the remote and host in separate terminals.

```sh
npx nx build nextjs_poc
npm run start:remote --workspace nextjs_poc
npm run start:host --workspace nextjs_poc
```

## Deploy the Next.js services

On Render, create two web services from the monorepo and use its root as each service's working directory. Use Node.js 24 and deploy the remote first. [Render monorepo documentation](https://render.com/docs/monorepo-support)

| Service | Build command                                                                              | Start command                                                                              |
| ------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Remote  | `npm ci --include=dev && npx nx build ui && npm run build --prefix nextjs_poc/apps/remote` | `npm exec --prefix nextjs_poc/apps/remote -- next start --hostname 0.0.0.0 --port "$PORT"` |
| Host    | `npm ci --include=dev && npx nx build ui && npm run build --prefix nextjs_poc/apps/host`   | `npm exec --prefix nextjs_poc/apps/host -- next start --hostname 0.0.0.0 --port "$PORT"`   |

For SSO, configure only the host service with the [production SSO variables](../README.md#configure-a-client-provider-in-production).

Set `NEXT_PUBLIC_CATALOG_REMOTE_ORIGIN` on the host to the deployed remote URL before building the host. Rebuild the host if the remote URL changes. The package is built from the monorepo during deployment and doesn't need to be published first.
