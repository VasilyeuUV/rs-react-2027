# Mini-shop — RS React Task 3

Mini-shop is a small React application built for **RS School React Task 3: State Management + Context**.
It provides a product catalogue, a cart with quantities and totals, persistent cart/theme settings, and a
light/dark theme switch.

- **Live demo:** <https://vasilyeuuv.github.io/rs-react-2027/state-management/>
- **Task specification:** [`docs/TASK.md`](./docs/TASK.md)
- **Decision log:** [`CHANGELOG.md`](./CHANGELOG.md)
- **AI coaching contract:** [`AGENTS.md`](./AGENTS.md)

> **Important — GitHub Pages deep-link limitation**
>
> On the deployed GitHub Pages site, direct navigation to `/cart` or a browser reload on the cart page
> returns **404**. Always enter the app through `/` and open the cart using the header **Cart** link.
> The cart itself still persists in the store and in `localStorage`; the limitation is at the static-host
> routing layer.
>
> Direct `/cart` navigation works locally with `pnpm dev` and `pnpm preview`, because Vite provides an SPA
> fallback there. The shared course Pages workflow does not provide a root SPA fallback for this module.
> The Playwright test that opens `/cart` directly runs against `vite preview` and therefore does not
> validate the deployed Pages behaviour.

## Features

- Product catalogue loaded from **FakeStore API**.
- Redux Toolkit store for products and cart.
- Add to cart, increment/decrement quantity, remove an item, clear the cart.
- Cart summary in the header with total item count and total price.
- Cart persistence across navigation and reloads through `localStorage`.
- Theme switch implemented with **React Context**; light/dark tokens are defined once with CSS `light-dark()`.
- Theme preference order: saved choice → system preference → light.
- Cart and theme use separate storage keys: `mini-shop:cart:v1` and `mini-shop:theme:v1`.
- Loading, empty, error, offline, and rate-limit states.
- Responsive CSS Modules; no component-library dependency.
- Unit/component tests with Vitest + React Testing Library and E2E tests with Playwright.
- Accessibility: semantic landmarks, accessible names, `aria-pressed` on the theme toggle, and `role="alert"`
  for catalogue errors.

## Stack

| Area               | Choice                                 |
| ------------------ | -------------------------------------- |
| Build              | Vite                                   |
| UI                 | React 19 + TypeScript                  |
| State              | Redux Toolkit                          |
| Theme              | React Context API                      |
| Routing            | React Router                           |
| Styling            | CSS Modules + CSS custom properties    |
| Linting/formatting | Oxlint + Oxfmt                         |
| Unit tests         | Vitest + React Testing Library + jsdom |
| E2E tests          | Playwright                             |
| Git hooks/CI       | Husky + GitHub Actions                 |

## Prerequisites

- **Node.js 24** (pinned by `.nvmrc`).
- **pnpm** (`corepack enable` or the official installer).
- LF line endings (the repository has `.gitattributes`).

## Quick start

```sh
pnpm install
pnpm dev
```

`pnpm dev` uses the FakeStore API by default. To run with the local product fixture instead:

```sh
pnpm dev --mode local
```

Local fixture mode is useful for offline development and shows category emoji fallbacks because its
products have no image URLs.

### Commands

```sh
pnpm dev          # start the development server
pnpm build        # type-check and create the production build
pnpm preview      # serve the production build locally
pnpm test         # run unit and component tests
pnpm coverage     # run tests with coverage
pnpm e2e          # build, preview, and run Playwright tests
pnpm e2e:ui       # Playwright UI mode
pnpm lint         # Oxlint
pnpm format       # check formatting with Oxfmt
pnpm format:fix   # write formatting fixes
pnpm verify:harness
```

The first E2E run needs the Chromium browser:

```sh
pnpm exec playwright install chromium
```

## Data sources and offline behaviour

`src/data/dataSource.ts` selects the repository:

- **API** — default in both development and production.
- **Local** — enabled explicitly with `pnpm dev --mode local`.

The API adapter in `src/data/fake-api/`:

- fetches `https://fakestoreapi.com/products`;
- passes the request `AbortSignal` to `fetch`;
- validates the response and every product payload;
- maps API dollars to `priceCents` with `Math.round(price * 100)`;
- maps the API image URL through the shared URL parser.

The application does **not** silently replace a failed API request with local fixtures in production.
Instead, the catalogue shows an error alert:

- browser offline → `No internet connection. Check your connection and try again.`;
- HTTP 429 → `Too many requests. Please try again later.`;
- other network/HTTP failures → `Could not load products. Please try again later.`

This means the deployed catalogue depends on FakeStore API being available. Local fixtures are retained for
tests and for explicit local mode. E2E tests stub the API with `page.route` so the test suite stays
deterministic and offline.

## Architecture and state decisions

```text
src/
  configs/      site metadata and asset paths
  data/         ProductRepository port, local and FakeStore adapters
  domain/       Product domain type
  store/        Redux Toolkit slices, selectors, cart and theme storage
  types/        shared value types such as parsed URLs
  ui/           pages, features, common components, layout, theme
e2e/            Playwright specs and API stub helper
```

### Why Redux Toolkit for products and cart

Products and cart are domain data with frequent small changes. Redux Toolkit gives the project explicit
actions, reducers, selectors, thunks with `AbortSignal` support, and the ability to subscribe to only the
pieces of state a component needs. The catalogue does not subscribe to cart updates, and the cart summary
does not subscribe to the product list.

### Why React Context for the theme

The theme is a global UI setting that changes rarely. It is a good fit for React Context, and it avoids
putting presentation preference into the domain store. The provider value is memoized with `useMemo`.
Feature 5 of the task also requires the theme switch to use the Context API.

Cart data and cart persistence stay in the store. Theme state and theme persistence stay outside Redux.
The only direct DOM write for the theme is `document.documentElement.dataset.theme` inside a `useEffect`.

## Testing

### Unit and component tests

Vitest and React Testing Library cover:

- store reducers and selectors;
- the products thunk through `createAppStore` with an injected fake `ProductRepository`;
- cart persistence and cart selectors;
- components through roles, accessible names, clicks, and visible state;
- theme provider, storage, system-preference fallback, toggle state, and the `useTheme` error outside a
  provider;
- FakeStore API DTO mapping, validation, HTTP failures, offline behaviour, and rate limiting.

Tests isolate shared state with `localStorage.clear()`, `vi.unstubAllGlobals()`, and removal of
`data-theme` where needed. Coverage thresholds are configured in `vite.config.ts`.

### E2E tests

Playwright covers:

- adding a product and changing its quantity;
- persistence of the cart after reload;
- removing one item and clearing the cart;
- theme toggling and theme persistence;
- initial system-theme behaviour;
- opening `/cart` directly against the local preview server.

Playwright installs the API stub before navigation. Each test gets a fresh browser context, so
`localStorage` starts empty. The specs use inline role-based locators and import constants from `src`.
There is no page-object layer because the suite is small and role-based locators are readable.

The direct `/cart` E2E test runs against `vite preview`, not against the GitHub Pages deployment. The
Pages limitation described at the top remains.

## Deployment and `/cart` limitation

The project is deployed to GitHub Pages through the course workflow at:

<https://vasilyeuuv.github.io/rs-react-2027/state-management/>

The workflow builds with a module base path and the app derives the router `basename`, asset paths, and
favicon from `import.meta.env.BASE_URL`.

The shared course Pages workflow currently provides a root `404.html` SPA fallback only for the `routing`
module. A build-level `404.html` inside the `state-management` module would not be at the pages site root,
so it does not solve this module's deep links. As a result:

- `/` and client-side navigation work;
- `/cart` works as a client-side route;
- direct `/cart` requests and reloads on the deployed Pages site return 404.

For clean `/cart` deep links, this module would need a host with SPA rewrites (for example Netlify or
Vercel) or a path-aware root fallback in the shared Pages workflow. Switching to `HashRouter` would make
reloads work on static hosting but would change URLs to `/#/cart`.

## Course workflow and AI coaching harness

- Working branch: `state-management_VasilyeuUV`.
- Pull request target: `state-management` — never `main`.
- The repository retains the course's coaching contract in `AGENTS.md`, `CLAUDE.md`, and the
  assistant-specific instruction files.
- Every implementation decision is recorded in [`CHANGELOG.md`](./CHANGELOG.md).
- `pnpm verify:harness` checks that the instruction files and `AI-COACH-RULES` blocks remain intact.
