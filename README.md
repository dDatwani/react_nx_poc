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

Run both suites together with `npx nx run-many -t e2e -p nextjs_poc reactjs_poc`. To use an installed Chrome browser, prefix the command with `PLAYWRIGHT_CHROMIUM_CHANNEL=chrome`. Nx builds the selected POCs before Playwright starts their production servers. The tests verify server-rendered product HTML, browser-loaded reports, and the product dialog.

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
