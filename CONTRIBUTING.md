# Contributing to Satisium Ease

Thank you for contributing to Satisium Ease (`ease.satisium.com`).

## Local Setup

```bash
git clone https://github.com/satisium/ease.git
cd ease
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the Ease Studio workstation (`/app`).

## Verification

Run the full verification suite before opening a PR (Zero-Key Boot compatible):

```bash
pnpm lint && pnpm typecheck && pnpm knip && pnpm test && pnpm build && pnpm doctor && pnpm doctor:invariants
```

- `pnpm e2e` — Run Playwright smoke and accessibility tests.

## Organization PR & Release Rules

Branching, Conventional PR titles, squash merges, and automated SemVer releases follow the org guide:

- [Satisium Organization Contributing Guide](https://github.com/satisium/.github/blob/main/CONTRIBUTING.md)
