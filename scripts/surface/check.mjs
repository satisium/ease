import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SUPPORTED_CONTRACT_VERSION = 1;
const rootDir = process.cwd();
const warnOnly = process.argv.includes("--warn");
const changedOnly = process.argv.includes("--changed");

function normalizePosix(p) {
  return p.replaceAll("\\", "/").replace(/^\.\//, "");
}

function globToRegExp(pattern) {
  const norm = normalizePosix(pattern);
  let out = "^";
  for (let i = 0; i < norm.length; i += 1) {
    const ch = norm[i];
    if (ch === "*") {
      if (norm[i + 1] === "*") {
        if (norm[i + 2] === "/") {
          out += "(?:.*/)?";
          i += 2;
        } else {
          out += ".*";
          i += 1;
        }
      } else {
        out += "[^/]*";
      }
      continue;
    }
    if (ch === "?") {
      out += "[^/]";
      continue;
    }
    out += ".+^${}()|[]\\".includes(ch) ? `\\${ch}` : ch;
  }
  return new RegExp(`${out}$`);
}

function loadContract() {
  const candidates = [
    path.resolve(rootDir, "src/styles/surface/surface.contract.json"),
    path.resolve(rootDir, "styles/surface/surface.contract.json"),
  ];
  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) continue;
    const parsed = JSON.parse(fs.readFileSync(candidate, "utf8"));
    if (parsed.contractVersion !== SUPPORTED_CONTRACT_VERSION) {
      console.error(
        `Unsupported contractVersion ${parsed.contractVersion} in ${normalizePosix(path.relative(rootDir, candidate))}.`,
      );
      process.exit(2);
    }
    return parsed;
  }
  console.error('Missing surface.contract.json. Run "pnpm surface:build".');
  process.exit(2);
}

function getChangedFiles() {
  const out = execFileSync("git", ["status", "--porcelain"], {
    cwd: rootDir,
    encoding: "utf8",
  });
  return new Set(
    out
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => normalizePosix(line.slice(3).trim().split(" -> ").pop())),
  );
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next", ".git", "dist"].includes(entry.name))
        continue;
      walk(full, out);
    } else if (/\.(tsx?|jsx?|css|mjs)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function isIgnored(lines, idx) {
  const curr = lines[idx] ?? "";
  const prev = idx > 0 ? (lines[idx - 1] ?? "") : "";
  return (
    /surface-engine-ignore\s*:/.test(curr) ||
    /surface-engine-ignore\s*:/.test(prev)
  );
}

function main() {
  const t0 = performance.now();
  const contract = loadContract();
  const ignoreMatchers = (contract.ignorePaths ?? []).map(globToRegExp);
  const changed = changedOnly ? getChangedFiles() : null;

  const roots = ["src", "app", "components", "lib", "hooks", "store"]
    .map((d) => path.resolve(rootDir, d))
    .filter((d) => fs.existsSync(d));
  const files = roots.flatMap((d) => walk(d));

  const arbitraryBracketRe =
    /\b(?:rounded(?:-(?:t|r|b|l|tl|tr|br|bl|s|e|ss|se|es|ee))?|shadow)-\[[^\]]+\]/;
  const deadBoxShadowRe =
    /(?<!drop-)\bshadow-(?:2xs|xs|sm|md|lg|xl|2xl|inner)\b/;
  const manualDarkDropShadowRe = /\bdark:drop-shadow-none\b/;
  const rawDropShadowRe = /\bdrop-shadow-(?:xs|sm|md|lg|xl|2xl)\b/;
  const arbitraryZRe = /\bz-\[[^\]]+\]/;
  const rawBackdropBlurRe = /\bbackdrop-blur-(?:xs|sm|md|lg|xl|2xl|3xl)\b/;
  const borderClassRe =
    /(?:^|[\s"'`])border(?:-(?:t|r|b|l|x|y|s|e|2|4))?(?=[\s"'`]|$)/;

  const hasGlassBlur = Boolean(contract.glass?.blurSteps?.length);
  const hasLayers = Boolean(
    contract.layers && Object.keys(contract.layers).length,
  );

  const violations = [];
  let scanned = 0;

  for (const file of files) {
    const rel = normalizePosix(path.relative(rootDir, file));
    if (rel === "src/app/globals.css" || rel === "app/globals.css" || rel.startsWith("src/styles/") || rel.startsWith("styles/"))
      continue;
    if (ignoreMatchers.some((re) => re.test(rel))) continue;
    if (changed && !changed.has(rel)) continue;

    scanned += 1;
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);

    lines.forEach((line, idx) => {
      if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)) return;
      if (isIgnored(lines, idx)) return;

      const lineNo = idx + 1;
      const push = (rule, severity, message) => {
        violations.push({ rel, lineNo, rule, severity, message });
      };

      const arb = line.match(arbitraryBracketRe);
      if (arb) {
        push(
          "surface/arbitrary-bracket",
          "error",
          `Arbitrary surface bracket "${arb[0]}". Use derived surface tokens.`,
        );
      }

      if (
        contract.elevation?.zeroDefaultShadows ||
        contract.elevation?.mode !== "box"
      ) {
        const dead = line.match(deadBoxShadowRe);
        if (dead) {
          push(
            "surface/dead-box-shadow",
            "error",
            `Box-shadow "${dead[0]}" is disabled by surface.config.ts (zeroDefaultShadows/mode).`,
          );
        }
      }

      if (
        contract.elevation?.mode === "drop" &&
        contract.elevation?.darkMode === "none" &&
        manualDarkDropShadowRe.test(line)
      ) {
        push(
          "surface/manual-dark-drop-shadow",
          "error",
          'Manual "dark:drop-shadow-none" override. Use surface-drop-* tokens instead.',
        );
      }

      if (contract.elevation?.mode === "drop") {
        const rawDrop = line.match(rawDropShadowRe);
        if (rawDrop) {
          push(
            "surface/raw-drop-shadow",
            "error",
            `Raw "${rawDrop[0]}". Use surface-drop-* (or annotate with // surface-engine-ignore: <reason>).`,
          );
        }
      }

      if (hasLayers) {
        const rawZ = line.match(arbitraryZRe);
        if (rawZ) {
          push(
            "surface/arbitrary-z-index",
            "error",
            `Arbitrary z-index "${rawZ[0]}". Use a registered surface-z-* layer token.`,
          );
        }
      }

      if (hasGlassBlur) {
        const rawBlur = line.match(rawBackdropBlurRe);
        if (rawBlur) {
          push(
            "surface/raw-backdrop-blur",
            "error",
            `Raw "${rawBlur[0]}". Use a registered surface-glass-* token instead.`,
          );
        }
      }

      if (
        contract.borders?.default === "none" &&
        !/border-(?:none|0|collapse|separate|spacing|radius|color|width|style|box)/.test(
          line,
        ) &&
        !line.includes("border-b-0") &&
        !line.includes("border-t-0") &&
        !line.includes("border-x-0") &&
        !line.includes("border-y-0")
      ) {
        const bd = line.match(borderClassRe);
        if (bd) {
          push(
            "surface/border-policy",
            contract.borders.severity ?? "warning",
            `Border utility "${bd[0].trim()}" violates borders.default="none" (annotate with // surface-engine-ignore: <reason> if intentional).`,
          );
        }
      }
    });
  }

  const errors = violations.filter((v) => v.severity === "error");
  const warnings = violations.filter((v) => v.severity === "warning");
  const ms = (performance.now() - t0).toFixed(1);

  for (const v of errors) {
    console.error(`${v.rel}:${v.lineNo} [error] (${v.rule}) ${v.message}`);
  }
  for (const v of warnings.slice(0, 20)) {
    console.warn(`${v.rel}:${v.lineNo} [warning] (${v.rule}) ${v.message}`);
  }
  if (warnings.length > 20) {
    console.warn(`... +${warnings.length - 20} more border-policy warning(s).`);
  }

  console.log(
    `Surface contract check: ${errors.length} error(s), ${warnings.length} warning(s) across ${scanned} file(s) in ${ms}ms.`,
  );

  if (errors.length > 0 && !warnOnly) {
    process.exit(1);
  }
}

main();
