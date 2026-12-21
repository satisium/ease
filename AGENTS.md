# AGENTS.md — Satisium Ease

## Role

- **Product:** Satisium Ease (`ease.satisium.com`) — `maintenance_only` kinetic workbench (`v1.0.0`, bug fixes, security patches, and umbrella spine alignment only).
- **Architecture:** Gear 1 Static Export (`output: "export"` in `next.config.mjs`) deployed to Cloudflare Pages (`out/`), Node.js 22 (`.nvmrc`), `pnpm@10.12.4`.

## Commands

- `pnpm install` — Install dependencies.
- `pnpm lint && pnpm typecheck && pnpm knip && pnpm test && pnpm build && pnpm doctor && pnpm doctor:invariants && pnpm verify:surface` — Full CI verification (Zero-Key Boot compatible).
- `pnpm e2e` — Run Playwright smoke and accessibility checks.

## Design System Contract (`DS v2.0` — `studios` tier)

- Compiled detached sockets live under `styles/{surface,color,type,motion}/*` plus `styles/typeset.css` and `styles/app-chrome.css` (do NOT hand-edit compiled outputs).
- AI design skills live under `.agents/skills/{color,design-contract,motion,surface,typography,ui-port}/`.
- Surface contract (`pnpm verify:surface`) enforces derived `rounded-*` (`--radius: 0.5rem`), `surface-drop-*`, `surface-glass-*`, and `surface-z-*` tokens with `borders.default: "none"`.
- Color polarity (`ADR-017`): `primary` / `primary-foreground` / `ring` are strictly monochrome; `brand` is Umbrella Vermillion; `brand-group` is Violet.
- Typeset v1.0 (`styles/typeset.css`) replaces `@tailwindcss/typography` (`prose` → `.typeset`).
- Root layout (`app/`, `components/`, `lib/`, `core/`), `radix-maia` (`components.json`), and `.husky/` are preserved per `ADR-010`.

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
