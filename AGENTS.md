# AGENTS.md — Satisium Ease

## Role

- **Product:** Satisium Ease (`ease.satisium.com`) — `maintenance_only` kinetic workbench (`v1.0.0`, bug fixes, security patches, and umbrella spine alignment only).
- **Architecture:** Gear 1 Static Export (`output: "export"` in `next.config.mjs`) deployed to Cloudflare Pages (`out/`), Node.js 22 (`.nvmrc`), `pnpm@10.12.4`.

## Commands

- `pnpm install` — Install dependencies.
- `pnpm lint && pnpm typecheck && pnpm knip && pnpm test && pnpm build && pnpm doctor && pnpm doctor:invariants` — Full CI verification (Zero-Key Boot compatible).
- `pnpm e2e` — Run Playwright smoke and accessibility checks.

## Repo Boundaries

- `core/` MUST remain 100% pure TypeScript (zero React, DOM, or `window` imports); `components/` handles UI and 120fps `TrackConductor` bindings.
- Never commit secrets or `.env.local`; keep Zero-Key Boot intact.
- Use tokens only (zero opacity modifiers), `lib/routes.ts` for routes, `lib/nav.ts` for navigation, `lib/hotkeys.ts` for shortcuts, and `lib/motion.ts` for springs/easings.
- Keep PostHog & GA4 Consent Mode v2 gated on explicit user consent and production environment checks.

## Org Git & Release Rule

- Branch off `main` (`feat/`, `fix/`, `chore/`, `docs/`, `refactor/`). Never commit or push directly to `main`.
- Use Conventional PR titles (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `!:`), squash-only merges (`PR_TITLE`, blank body), and automatic branch deletion.
- Push branches and open PRs without auto-merging unless explicitly instructed by the Founder.
- Releases use build-injected SemVer only: `deploy-pages.yml@v1` computes SemVer from merged PR titles and seals GitHub Releases after Cloudflare Direct Upload (never add manual release/changelog tools).

## AI Session & Issue-Linkage Protocol

- **PR Issue Linkage (CI-enforced):** Every PR body must include `Closes #N`, `Fixes #N`, or `Refs #N` (or apply the `no-issue` label for standalone maintenance).
- **Model / Effort Gate:** Before each new slice, recommend switching thinking effort (`Low` for git/docs/verification, `Medium` for bounded refactors, `High` for architecture/debugging).
- **Session Receipt:** After merging a slice, print a 5-line receipt: Merged PR, Key Changes, Verification, Next Step, and Recommended Effort.
