# Decision log — Character Catalog (Task 2)

## 2026-12-16 — Template sync & working branch (setup)

- **Did:** Added a `template` remote (rolling-scopes-school/rs-react-setup), merged `template/routing` (`bca7ce1`) into the local `routing` and resolved the 16 add/add conflicts in favour of the template — `.agents/skills/*` + `.claude/skills/defend` YAML frontmatter quoting, `docs/TASK.md` link/wording fixes, and `coverage.include: ['src/**/*.{js,jsx,ts,tsx}']` in `vite.config.ts`. Pushed the synced `routing`, created the working branch `routing_VasilyeuUV` from it and pushed it too. Post-merge checks from the template hooks: `verify:harness` OK, `oxlint` 0 warnings/errors, `oxfmt --check` clean, `vitest` 1/1.
- **Options considered:** Not a design decision point — mechanical setup. Two git routes existed: merge with `--allow-unrelated-histories` (keeps the fork's history, no force-push) vs reset to the template + force-push. Took the merge; no implementation choice was involved.
- **Decision & justification:** Unresolved (not the student's call) — setup/sync step, no design decision.
- **Concepts explained:** the fork's `routing` branch was created with "Use this template", so it has no common ancestor with the template's `routing` — hence the merge needed `--allow-unrelated-histories` and every file the template had changed showed up as an add/add conflict. Also: SSH auth to GitHub is unavailable in this environment, so the pushes and tracking-ref updates were done over HTTPS (`origin` URL left untouched as SSH).
- **TODO:** keep `template` remote for later syncs; `.vscode/` is untracked (mostly git-ignored).

## 2026-12-20 — Router choice: React Router v8 in declarative mode

- **Did:** Recorded the router decision and the rendering-mode decision before any routing code was written. No dependencies installed yet. Confirmed `react-router` latest on npm is `8.5.5` (v8).
- **Options considered:** Router — React Router vs TanStack Router, weighed on the API actually used (nested layouts / `Outlet`, dynamic params, search params), the data-loading model, bundle + learning cost, and how the choice pairs with later state/query choices in the program's "library paths"; reading `docs/router.md` → _Getting Started_ / _API Reference_, TanStack Router official docs, `docs/README.md` decision → reading map. Mode — declarative (`BrowserRouter` + `Routes`/`Route`, fetching in components) vs data mode (`createBrowserRouter` + loaders/actions), weighed on app size, where loading/error are handled, testability; reading `docs/router.md` → _Getting Started_ and the data-router links.
- **Decision & justification:** React Router v8 in declarative mode — student's reasons: its five built-in entities are enough for the task while TanStack would need extra plugins; TanStack is a strong tool for large projects but overkill for this two-page study app; simpler tests (simple mocks) and plenty of examples online; declarative mode covers every task requirement, explicit data fetching is easier to test, and the data-mode benefits are not needed here — moving to data mode later is additive and won't require a rewrite.
- **Concepts explained:** the pairing with later state/query choices (library paths) was flagged without steering; what the two React Router modes change in how data is loaded; verified the published major version.
- **TODO:** add `react-router` (8.x) when Feature 2 starts.

## 2026-12-20 — URL schema for list, detail and search

- **Did:** Recorded the URL schema and route structure: list `/characters?page=2&search=rick`, detail `/characters/:id?page=2&search=rick`, with the detail as a nested route under `/characters` rendered through the parent's `Outlet` (master-detail).
- **Options considered:** query-driven state (`?page=2&details=1`), path-driven values (`/:page/:id`) and a hybrid (entity in the path, list state in the query); weighed on shareable/bookmarkable links, back/forward behaviour, visible state always matching the URL, and the task FAQ (the page param always in the URL, `?page=1` even by default); reading `docs/router.md` → _Basic Routing_ (URL values) and _Hooks_ (`useSearchParams`, `useParams`).
- **Decision & justification:** Hybrid — student's reasons: the spec (Feature 4) requires the nested detail view; nesting with a param is the chosen router's native pattern (built-in param parsing); defaults and validation are simpler this way.
- **Concepts explained:** how a nested route rendered via `Outlet` produces the master-detail layout; the difference between a route param and query-driven list state.
- **TODO:** two details still to decide before the list page is built — how a bare `/characters` (no `?page=`) is normalised so the page always lives in the URL, and where the "close detail" control navigates.

## 2026-12-20 — E2E scope & structure (Playwright)

- **Did:** Recorded the E2E scope and organisation. No spec files written yet.
- **Options considered:** which user journeys to cover (mandatory: paginate the list, open + close a detail, search, 404) and how to organise specs (page-object classes vs lightweight helper functions vs inline selectors); criteria: user-visible behaviour, specs run against the built app; reading `docs/README.md` → Playwright.
- **Decision & justification:** cover the four mandatory journeys plus two extras (About page, reload on a detail URL); organise through lightweight helper functions (no classes, no state) in one module so they are reusable and the tests read as user steps — student's stated reasons.
- **Concepts explained:** `playwright.config.ts` already starts `pnpm build && pnpm preview --port 4173` as its web server and CI has a separate `e2e` job; E2E asserts what the user sees, not implementation details.
- **TODO:** the "reload on a detail URL" journey depends on the SPA fallback of the deploy target — verify it on the deployed URL, not only on `vite preview`. Unit-test strategy (what Vitest/RTL covers and how the network is mocked) is still an open decision — ask before Feature 8.

## 2026-12-20 — API and deployment target

- **Did:** Recorded the data source and the deploy target. No deploy workflow added yet — the starter's `.github/workflows/ci.yml` in this branch is CI-only (harness check, lint, format, coverage, build, e2e).
- **Options considered:** any key-free paginated API (Rick & Morty is the suggestion in `docs/TASK.md`); deploy on GitHub Pages / Netlify / Vercel with an SPA fallback to `index.html` so direct visits to nested URLs and reloads work.
- **Decision & justification:** Rick & Morty API — the recommendation in the spec; GitHub Pages — through the template's ready-made case, accounting for its specifics (student's words).
- **Concepts explained:** GitHub Pages serves static files only, so a deep link like `/characters/42` needs a fallback to `index.html`; the task asks for the live link in the PR description.
- **TODO:** add the Pages deploy workflow + SPA fallback, confirm deep links and reloads work on the deployed URL, put the live link into the PR description.
