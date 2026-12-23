<p align="left">
  <img src="https://assets.satisium.com/brand/product-ease.svg" width="40" height="40" alt="Satisium Ease" />
</p>

# Ease

**Local-first kinetic curve workbench for previewing, comparing, and exporting Bézier & Spring physics.**

[![Live](https://img.shields.io/badge/ease.satisium.com-live-090809?style=flat-square)](https://ease.satisium.com)
[![License](https://img.shields.io/github/license/satisium/ease?style=flat-square&color=090809)](LICENSE)
[![Stars](https://img.shields.io/github/stars/satisium/ease?style=flat-square&color=090809)](https://github.com/satisium/ease/stargazers)
[![Sponsors](https://img.shields.io/badge/sponsor-satishkumarsajjan-090809?style=flat-square)](https://github.com/sponsors/satishkumarsajjan)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://assets.satisium.com/ease/readme/ease-app-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="https://assets.satisium.com/ease/readme/ease-app-light.png" />
  <img alt="Satisium Ease workbench" src="https://assets.satisium.com/ease/readme/ease-app-dark.png" width="100%" />
</picture>

Open the workbench directly at **[ease.satisium.com](https://ease.satisium.com)** — zero sign-up, zero backend, 100% local-first.

## Highlights

- **21 habitats** & **32 transition tracks** for real-world UI auditioning
- **35 Bézier + 26 spring presets** with an **analytical ODE spring solver**
- Export **CSS `linear()`**, **Tailwind v4**, **Motion**, **GSAP**, and **`#hash` share URLs**
- Pure TypeScript `core/` engine separated from 120fps `TrackConductor` bindings

## Local Development

Requires Node `22` and `pnpm@10.12.4`.

```bash
pnpm install
pnpm dev
```

Full verification:

```bash
pnpm lint && pnpm typecheck && pnpm knip && pnpm test && pnpm build && pnpm doctor && pnpm doctor:invariants
```

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Security reports go to `security@satisium.com` ([SECURITY.md](SECURITY.md)).

---

Part of **[The Satisium Umbrella](https://satisium.com)** · [Discord](https://discord.gg/Jp3mJnqMT) · [X](https://x.com/satisium) · [Threads](https://www.threads.com/@satisium) · [Instagram](https://www.instagram.com/satisium/) · [Email](mailto:hello@satisium.com) · [Sponsors](https://github.com/sponsors/satishkumarsajjan)
