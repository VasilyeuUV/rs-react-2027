# Decision log — Character Catalog (Task 2)

## 2026-12-16 — Template sync & working branch (setup)

- **Did:** Added a `template` remote (rolling-scopes-school/rs-react-setup), merged `template/routing` (`bca7ce1`) into the local `routing` and resolved the 16 add/add conflicts in favour of the template — `.agents/skills/*` + `.claude/skills/defend` YAML frontmatter quoting, `docs/TASK.md` link/wording fixes, and `coverage.include: ['src/**/*.{js,jsx,ts,tsx}']` in `vite.config.ts`. Pushed the synced `routing`, created the working branch `routing_VasilyeuUV` from it and pushed it too. Post-merge checks from the template hooks: `verify:harness` OK, `oxlint` 0 warnings/errors, `oxfmt --check` clean, `vitest` 1/1.
- **Options considered:** Not a design decision point — mechanical setup. Two git routes existed: merge with `--allow-unrelated-histories` (keeps the fork's history, no force-push) vs reset to the template + force-push. Took the merge; no implementation choice was involved.
- **Decision & justification:** Unresolved (not the student's call) — setup/sync step, no design decision.
- **Concepts explained:** the fork's `routing` branch was created with "Use this template", so it has no common ancestor with the template's `routing` — hence the merge needed `--allow-unrelated-histories` and every file the template had changed showed up as an add/add conflict. Also: SSH auth to GitHub is unavailable in this environment, so the pushes and tracking-ref updates were done over HTTPS (`origin` URL left untouched as SSH).
- **TODO:** keep `template` remote for later syncs; `.vscode/` is untracked (mostly git-ignored).
