/**
 * Accessibility check: runs axe-core on every route of the app and fails if
 * any page has a violation.
 *
 * What it tests
 *   - Rules: WCAG 2.0 / 2.1 / 2.2 levels A and AA, plus axe best practices.
 *   - Pages: home, recipe list/detail/new/edit, review list/detail/new/edit,
 *     "Which recipe?" (review form with no recipe), log in, sign up, and 404.
 *   - Variants: light and dark color scheme, at 1280px and 390px wide.
 *
 * Where it runs
 *   Against https://dorm-gourmet.onrender.com by default. Set A11Y_BASE_URL to
 *   test something else, e.g. a local build served by the backend:
 *     A11Y_BASE_URL=http://localhost:3000 npm run a11y
 *
 * Logged-in pages
 *   The new/edit forms need an account. Set A11Y_USERNAME and A11Y_PASSWORD to
 *   an existing account to include them; without those they are skipped.
 *   Edit pages show the "not yours" screen unless that account owns the first
 *   recipe/review. The editable form is the same component as the new form.
 *
 * Usage
 *   npx playwright install chromium   # once, downloads the browser
 *   npm run a11y                      # prints results, exits 1 on violations
 *   npm run a11y -- report.json       # also writes the full results as JSON
 *
 * "Needs review" items (axe "incomplete") are listed but don't fail the run.
 * Expect the decorative star and menu glyphs here: axe skips contrast on
 * symbol-only text. Their contrast was checked by hand (stars >= 3:1).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const AXE_SOURCE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const AXE_VERSION = require("axe-core/package.json").version;

const BASE = (
  process.env.A11Y_BASE_URL || "https://dorm-gourmet.onrender.com"
).replace(/\/$/, "");
const USERNAME = process.env.A11Y_USERNAME;
const PASSWORD = process.env.A11Y_PASSWORD;
const REPORT_PATH = process.argv[2];

const TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];
const VARIANTS = [
  { scheme: "light", width: 1280, height: 800 },
  { scheme: "dark", width: 1280, height: 800 },
  { scheme: "light", width: 390, height: 844 },
  { scheme: "dark", width: 390, height: 844 },
];
// The free Render instance can take up to a minute to wake up.
const TIMEOUT_MS = 90_000;

async function getJson(path) {
  const res = await fetch(BASE + path);
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status}`);
  return res.json();
}

// Prefer a recipe that has reviews, so the reviews section is tested too.
const { reviews } = await getJson("/api/reviews");
const { recipes } = await getJson("/api/recipes");
const review = reviews[0];
const recipeId = review?.recipeId ?? recipes[0]?.id;
if (!recipeId) throw new Error("No recipes found to test against");

const routes = [
  { name: "home", path: "/" },
  { name: "recipes", path: "/recipes" },
  { name: "recipe-detail", path: `/recipes/${recipeId}` },
  { name: "reviews", path: "/reviews" },
  review && { name: "review-detail", path: `/reviews/${review._id}` },
  { name: "login", path: "/login" },
  { name: "register", path: "/register" },
  { name: "404", path: "/no-such-page" },
  { name: "recipe-new", path: "/recipes/new", auth: true },
  { name: "recipe-edit", path: `/recipes/${recipeId}/edit`, auth: true },
  {
    name: "review-new",
    path: `/reviews/new?recipeId=${recipeId}`,
    auth: true,
  },
  { name: "review-new (no recipe)", path: "/reviews/new", auth: true },
  review && {
    name: "review-edit",
    path: `/reviews/${review._id}/edit`,
    auth: true,
  },
].filter(Boolean);

const canLogIn = Boolean(USERNAME && PASSWORD);
if (!canLogIn) {
  console.log(
    "A11Y_USERNAME / A11Y_PASSWORD not set: skipping logged-in pages.\n",
  );
}

function summarize(list) {
  return list.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    helpUrl: v.helpUrl,
    nodes: v.nodes.map((n) => ({
      target: n.target.join(" "),
      html: n.html,
      failureSummary: n.failureSummary,
    })),
  }));
}

const browser = await chromium.launch();
const results = [];

try {
  for (const variant of VARIANTS) {
    for (const loggedIn of canLogIn ? [false, true] : [false]) {
      const context = await browser.newContext({
        viewport: { width: variant.width, height: variant.height },
        colorScheme: variant.scheme,
      });
      context.setDefaultTimeout(TIMEOUT_MS);
      const page = await context.newPage();

      if (loggedIn) {
        const res = await page.request.post(`${BASE}/api/auth/login`, {
          data: { username: USERNAME, password: PASSWORD },
        });
        if (!res.ok()) throw new Error(`Log in failed: ${res.status()}`);
      }

      for (const route of routes) {
        if (Boolean(route.auth) !== loggedIn) continue;
        await page.goto(BASE + route.path, { waitUntil: "networkidle" });
        // Wait for data-driven pages to finish their "Loading…" state.
        await page
          .waitForFunction(() => !/Loading/.test(document.body.innerText), {
            timeout: 15_000,
          })
          .catch(() => {});
        await page.addScriptTag({ content: AXE_SOURCE });
        const out = await page.evaluate(
          (tags) =>
            window.axe.run(document, {
              runOnly: { type: "tag", values: tags },
              resultTypes: ["violations", "incomplete"],
            }),
          TAGS,
        );
        const result = {
          name: route.name,
          path: route.path,
          ...variant,
          violations: summarize(out.violations),
          incomplete: summarize(out.incomplete),
        };
        results.push(result);
        const label = `${route.name} [${variant.scheme} ${variant.width}px]`;
        const nodes = result.violations.reduce((n, v) => n + v.nodes.length, 0);
        console.log(
          `${nodes ? "FAIL" : "ok  "} ${label.padEnd(40)} ` +
            `violations=${nodes} needs-review=${result.incomplete.length}`,
        );
      }

      if (loggedIn) await page.request.post(`${BASE}/api/auth/logout`);
      await context.close();
    }
  }
} finally {
  await browser.close();
}

const failures = results.filter((r) => r.violations.length > 0);
for (const r of failures) {
  console.log(`\n${r.name} [${r.scheme} ${r.width}px] ${BASE}${r.path}`);
  for (const v of r.violations) {
    console.log(`  ${v.id} (${v.impact}): ${v.help}\n  ${v.helpUrl}`);
    for (const n of v.nodes) {
      console.log(`    - ${n.target}\n      ${n.failureSummary}`);
    }
  }
}

if (REPORT_PATH) {
  writeFileSync(
    REPORT_PATH,
    JSON.stringify(
      { base: BASE, axeVersion: AXE_VERSION, tags: TAGS, results },
      null,
      2,
    ),
  );
  console.log(`\nFull results written to ${REPORT_PATH}`);
}

console.log(
  `\naxe-core ${AXE_VERSION} on ${BASE}: ${results.length} page runs, ` +
    `${failures.length} with violations.`,
);
process.exitCode = failures.length ? 1 : 0;
